/**
 * TindaStore.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Centralized in-memory + AsyncStorage store for TindaHero.
 *
 * DATA FLOW (priority order):
 *   1. In-memory (instant, always current)
 *   2. AsyncStorage (fast, persists across app restarts)
 *   3. Firebase (source of truth, synced in background)
 *
 * KEY DESIGN DECISIONS:
 *   - ready is ALWAYS true. Screens use their own firstLoad/loading flags
 *     (same as original code) — we never gate rendering on the store.
 *   - boot() fires notify() twice: once immediately with empty arrays so
 *     screens render right away, and again after AsyncStorage resolves.
 *   - Firebase sync is always non-blocking background work.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, serverTimestamp, query, orderBy,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';

// ─── Cache config ─────────────────────────────────────────────────────────────
const CACHE_TTL_MS     = 7 * 24 * 60 * 60 * 1000; // 7 days
const SYNC_INTERVAL_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

// ─── AsyncStorage keys ────────────────────────────────────────────────────────
const KEYS = {
  products:     (uid) => `tindahero_products_${uid}`,
  sales:        (uid) => `tindahero_sales_${uid}`,
  suppliers:    (uid) => `tindahero_suppliers_${uid}`,
  pendingProds: (uid) => `tindahero_pending_${uid}`,
  pendingSales: (uid) => `tindahero_sales_pending_${uid}`,
  prodMeta:     (uid) => `tindahero_cache_meta_${uid}`,
  salesMeta:    (uid) => `tindahero_sales_cache_meta_${uid}`,
};

// ─── Low-level helpers ────────────────────────────────────────────────────────
const readAS = async (key) => {
  try { const d = await AsyncStorage.getItem(key); return d ? JSON.parse(d) : null; }
  catch { return null; }
};
const writeAS = async (key, value) => {
  try { await AsyncStorage.setItem(key, JSON.stringify(value)); } catch {}
};
const withTimeout = (promise, ms = 6000) =>
  Promise.race([
    promise,
    new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms)),
  ]);

const toISO = (v) => {
  if (!v) return new Date().toISOString();
  if (typeof v === 'string') return v;
  if (typeof v.toDate === 'function') return v.toDate().toISOString();
  if (typeof v.seconds === 'number') return new Date(v.seconds * 1000).toISOString();
  return new Date(v).toISOString();
};

// ─── Pub/sub ──────────────────────────────────────────────────────────────────
let _listeners = new Set();
const notify = () => {
  const snap = getSnapshot();
  _listeners.forEach((fn) => fn(snap));
};

// ─── State ────────────────────────────────────────────────────────────────────
// ready is permanently true — we never want screens stuck on a loader
// because the store hasn't finished booting yet.
let _state = {
  uid:               null,
  products:          [],
  sales:             [],
  suppliers:         [],
  isOnline:          true,
  bgSyncing:         false,
  prodCacheExpired:  false,
  salesCacheExpired: false,
  prodLastSynced:    null,
  salesLastSynced:   null,
  pendingProdCount:  0,
  pendingSaleCount:  0,
};

let _isSyncingProds = false;
let _isSyncingSales = false;
let _bootedUid      = null; // track which user we've booted for

// ─── Snapshot ─────────────────────────────────────────────────────────────────
export const getSnapshot = () => ({ ..._state });

// ─── Subscribe ────────────────────────────────────────────────────────────────
export const subscribe = (fn) => {
  _listeners.add(fn);
  fn(getSnapshot());
  return () => _listeners.delete(fn);
};

// ─── Boot ─────────────────────────────────────────────────────────────────────
// Safe to call multiple times — guards against re-booting the same uid.
export const boot = async (uid) => {
  if (_bootedUid === uid) return;
  _bootedUid = uid;

  // Immediately clear any previous user's data and notify.
  // Screens get empty arrays right away — same as their own initial useState([]).
  _state = {
    ..._state,
    uid,
    products:          [],
    sales:             [],
    suppliers:         [],
    prodCacheExpired:  false,
    salesCacheExpired: false,
    prodLastSynced:    null,
    salesLastSynced:   null,
    pendingProdCount:  0,
    pendingSaleCount:  0,
  };
  notify();

  // ── 1. Read AsyncStorage (typically < 50 ms) ──────────────────────────────
  const [
    rawProds, rawSales, rawSuppliers,
    prodMeta, salesMeta,
    pendingProds, pendingSales,
  ] = await Promise.all([
    readAS(KEYS.products(uid)),
    readAS(KEYS.sales(uid)),
    readAS(KEYS.suppliers(uid)),
    readAS(KEYS.prodMeta(uid)),
    readAS(KEYS.salesMeta(uid)),
    readAS(KEYS.pendingProds(uid)),
    readAS(KEYS.pendingSales(uid)),
  ]);

  const now          = Date.now();
  const prodExpired  = prodMeta  ? now > prodMeta.expiresAt  : false;
  const salesExpired = salesMeta ? now > salesMeta.expiresAt : false;

  _state = {
    ..._state,
    products:          prodExpired  ? [] : (rawProds  || []),
    sales:             salesExpired ? [] : (rawSales  || []).map(s => ({ ...s, createdAt: toISO(s.createdAt) })),
    suppliers:         rawSuppliers || [],
    prodCacheExpired:  prodExpired,
    salesCacheExpired: salesExpired,
    prodLastSynced:    prodMeta?.lastSynced  || null,
    salesLastSynced:   salesMeta?.lastSynced || null,
    pendingProdCount:  (pendingProds  || []).length,
    pendingSaleCount:  (pendingSales  || []).length,
  };
  notify(); // ← screens paint with real cached data here

  // ── 2. Background Firebase sync ───────────────────────────────────────────
  syncProducts(uid);
  syncSales(uid);
};

// ─── Teardown (logout) ────────────────────────────────────────────────────────
export const teardown = () => {
  _bootedUid = null;
  _state = {
    uid: null, products: [], sales: [], suppliers: [],
    isOnline: true, bgSyncing: false,
    prodCacheExpired: false, salesCacheExpired: false,
    prodLastSynced: null, salesLastSynced: null,
    pendingProdCount: 0, pendingSaleCount: 0,
  };
  notify();
};

// ─── Online status ────────────────────────────────────────────────────────────
export const setOnline = async (connected) => {
  const wasOffline = !_state.isOnline;
  _state = { ..._state, isOnline: connected };
  notify();

  if (connected && _state.uid && (wasOffline || _state.pendingProdCount > 0 || _state.pendingSaleCount > 0)) {
    syncProducts(_state.uid);
    syncSales(_state.uid);
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// PRODUCT SYNC
// ═══════════════════════════════════════════════════════════════════════════════

const _stampProdMeta = async (uid) => {
  const now  = Date.now();
  await writeAS(KEYS.prodMeta(uid), { lastSynced: now, expiresAt: now + CACHE_TTL_MS });
  _state = { ..._state, prodCacheExpired: false, prodLastSynced: now };
};

export const syncProducts = async (uid) => {
  if (_isSyncingProds) return;
  _isSyncingProds = true;
  _state = { ..._state, bgSyncing: true };
  notify();

  try {
    const q        = query(collection(db, 'users', uid, 'products'), orderBy('createdAt', 'desc'));
    const snapshot = await withTimeout(getDocs(q));
    const remote   = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    const pending  = _state.products.filter(p => p.pendingSync);
    const merged   = [...pending, ...remote.filter(r => !pending.find(p => p.id === r.id))];

    _state = { ..._state, products: merged, isOnline: true, bgSyncing: false, prodCacheExpired: false };
    await writeAS(KEYS.products(uid), merged);
    await _stampProdMeta(uid);
    notify();
    await _flushPendingProducts(uid);
  } catch {
    _state = { ..._state, isOnline: false, bgSyncing: false };
    notify();
  } finally {
    _isSyncingProds = false;
  }
};

const _flushPendingProducts = async (uid) => {
  const queue = (await readAS(KEYS.pendingProds(uid))) || [];
  if (!queue.length) return;
  const failed = [];

  for (const op of queue) {
    try {
      if (op.type === 'add') {
        const ref     = await withTimeout(addDoc(collection(db, 'users', uid, 'products'), { ...op.data, createdAt: serverTimestamp() }));
        const updated = _state.products.map(p => p.id === op.tempId ? { ...p, id: ref.id, pendingSync: false } : p);
        _state = { ..._state, products: updated };
        await writeAS(KEYS.products(uid), updated);
      } else if (op.type === 'update') {
        await withTimeout(updateDoc(doc(db, 'users', uid, 'products', op.id), op.data));
        const updated = _state.products.map(p => p.id === op.id ? { ...p, pendingSync: false } : p);
        _state = { ..._state, products: updated };
        await writeAS(KEYS.products(uid), updated);
      } else if (op.type === 'delete') {
        if (!op.id.startsWith('temp_'))
          await withTimeout(deleteDoc(doc(db, 'users', uid, 'products', op.id)));
      }
    } catch { failed.push(op); }
  }

  await writeAS(KEYS.pendingProds(uid), failed);
  _state = { ..._state, pendingProdCount: failed.length };
  notify();
};

// ═══════════════════════════════════════════════════════════════════════════════
// SALE SYNC
// ═══════════════════════════════════════════════════════════════════════════════

const _stampSalesMeta = async (uid) => {
  const now = Date.now();
  await writeAS(KEYS.salesMeta(uid), { lastSynced: now, expiresAt: now + CACHE_TTL_MS });
  _state = { ..._state, salesCacheExpired: false, salesLastSynced: now };
};

export const syncSales = async (uid) => {
  if (_isSyncingSales) return;
  _isSyncingSales = true;
  _state = { ..._state, bgSyncing: true };
  notify();

  try {
    const q        = query(collection(db, 'users', uid, 'sales'), orderBy('createdAt', 'desc'));
    const snapshot = await withTimeout(getDocs(q));
    const remote   = snapshot.docs.map(d => {
      const data = d.data();
      return { id: d.id, ...data, createdAt: toISO(data.createdAt) };
    });
    const pending = _state.sales.filter(s => s.pendingSync);
    const merged  = [...pending, ...remote.filter(r => !pending.find(p => p.id === r.id))];

    _state = { ..._state, sales: merged, isOnline: true, bgSyncing: false, salesCacheExpired: false };
    await writeAS(KEYS.sales(uid), merged);
    await _stampSalesMeta(uid);
    notify();
    await _flushPendingSales(uid);
  } catch {
    _state = { ..._state, isOnline: false, bgSyncing: false };
    notify();
  } finally {
    _isSyncingSales = false;
  }
};

const _flushPendingSales = async (uid) => {
  const queue = (await readAS(KEYS.pendingSales(uid))) || [];
  if (!queue.length) return;
  const failed = [];

  for (const op of queue) {
    try {
      if (op.type === 'add') {
        const ref = await withTimeout(addDoc(collection(db, 'users', uid, 'sales'), { ...op.data, createdAt: serverTimestamp() }));
        if (!op.productId.startsWith('temp_'))
          await withTimeout(updateDoc(doc(db, 'users', uid, 'products', op.productId), { stock: op.newStock }));
        const updated = _state.sales.map(s => s.id === op.tempId ? { ...s, id: ref.id, pendingSync: false } : s);
        _state = { ..._state, sales: updated };
        await writeAS(KEYS.sales(uid), updated);
      }
    } catch { failed.push(op); }
  }

  await writeAS(KEYS.pendingSales(uid), failed);
  _state = { ..._state, pendingSaleCount: failed.length };
  notify();
};

// ═══════════════════════════════════════════════════════════════════════════════
// PRODUCT MUTATIONS (InventoryScreen calls these)
// ═══════════════════════════════════════════════════════════════════════════════

export const addProduct = async (uid, data) => {
  const tempId  = `temp_${Date.now()}`;
  const newItem = { id: tempId, ...data, createdAt: new Date().toISOString(), pendingSync: true };
  const updated = [newItem, ..._state.products];
  _state = { ..._state, products: updated };
  await writeAS(KEYS.products(uid), updated);
  notify();

  try {
    const ref    = await withTimeout(addDoc(collection(db, 'users', uid, 'products'), { ...data, createdAt: serverTimestamp() }));
    const synced = _state.products.map(p => p.id === tempId ? { ...p, id: ref.id, pendingSync: false } : p);
    _state = { ..._state, products: synced, isOnline: true };
    await writeAS(KEYS.products(uid), synced);
    notify();
  } catch {
    _state = { ..._state, isOnline: false };
    const queue = (await readAS(KEYS.pendingProds(uid))) || [];
    await writeAS(KEYS.pendingProds(uid), [...queue, { type: 'add', tempId, data }]);
    _state = { ..._state, pendingProdCount: queue.length + 1 };
    notify();
  }
};

export const editProduct = async (uid, id, data) => {
  const updated = _state.products.map(p =>
    p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString(), pendingSync: true } : p);
  _state = { ..._state, products: updated };
  await writeAS(KEYS.products(uid), updated);
  notify();

  try {
    await withTimeout(updateDoc(doc(db, 'users', uid, 'products', id), data));
    const synced = _state.products.map(p => p.id === id ? { ...p, pendingSync: false } : p);
    _state = { ..._state, products: synced, isOnline: true };
    await writeAS(KEYS.products(uid), synced);
    notify();
  } catch {
    _state = { ..._state, isOnline: false };
    const queue = (await readAS(KEYS.pendingProds(uid))) || [];
    await writeAS(KEYS.pendingProds(uid), [...queue, { type: 'update', id, data }]);
    _state = { ..._state, pendingProdCount: queue.length + 1 };
    notify();
  }
};

export const deleteProduct = async (uid, id) => {
  const updated = _state.products.filter(p => p.id !== id);
  _state = { ..._state, products: updated };
  await writeAS(KEYS.products(uid), updated);
  notify();

  try {
    if (!id.startsWith('temp_'))
      await withTimeout(deleteDoc(doc(db, 'users', uid, 'products', id)));
    _state = { ..._state, isOnline: true };
    notify();
  } catch {
    _state = { ..._state, isOnline: false };
    const queue = (await readAS(KEYS.pendingProds(uid))) || [];
    await writeAS(KEYS.pendingProds(uid), [...queue, { type: 'delete', id }]);
    _state = { ..._state, pendingProdCount: queue.length + 1 };
    notify();
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// SALE MUTATIONS (SalesScreen calls these)
// Price/cost always resolved from _state.products — never stale.
// ═══════════════════════════════════════════════════════════════════════════════

export const recordSale = async (uid, saleData) => {
  const product      = _state.products.find(p => p.id === saleData.productId);
  const price        = product?.price ?? saleData.price ?? 0;
  const cost         = product?.cost  ?? saleData.cost  ?? 0;
  const qty          = saleData.qty ?? 1;
  const total        = price * qty;
  const profit       = (price - cost) * qty;
  const tempId       = `temp_${Date.now()}`;
  const newStock     = Math.max((product?.stock ?? 0) - qty, 0);
  const lowThreshold = product?.low ?? 5;

  const newSale = {
    id: tempId,
    ...saleData,
    price, cost, total, profit,
    createdAt:   new Date().toISOString(),
    pendingSync: true,
  };

  const updatedProds = _state.products.map(p =>
    p.id === saleData.productId
      ? { ...p, stock: newStock, status: newStock <= 0 ? 'Out of Stock' : newStock <= lowThreshold ? 'Low Stock' : 'In Stock' }
      : p
  );
  const updatedSales = [newSale, ..._state.sales];

  _state = { ..._state, sales: updatedSales, products: updatedProds };
  await Promise.all([
    writeAS(KEYS.sales(uid),    updatedSales),
    writeAS(KEYS.products(uid), updatedProds),
  ]);
  notify();

  try {
    const ref = await withTimeout(
      addDoc(collection(db, 'users', uid, 'sales'), { ...saleData, price, cost, total, profit, createdAt: serverTimestamp() }));
    if (!saleData.productId.startsWith('temp_'))
      await withTimeout(updateDoc(doc(db, 'users', uid, 'products', saleData.productId), { stock: newStock }));
    const synced = _state.sales.map(s =>
      s.id === tempId ? { ...s, id: ref.id, pendingSync: false, createdAt: toISO(s.createdAt) } : s);
    _state = { ..._state, sales: synced, isOnline: true };
    await writeAS(KEYS.sales(uid), synced);
    notify();
  } catch {
    _state = { ..._state, isOnline: false };
    const queue = (await readAS(KEYS.pendingSales(uid))) || [];
    await writeAS(KEYS.pendingSales(uid), [
      ...queue,
      { type: 'add', tempId, data: { ...saleData, price, cost, total, profit }, productId: saleData.productId, newStock },
    ]);
    _state = { ..._state, pendingSaleCount: queue.length + 1 };
    notify();
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// REACT HOOK
// ═══════════════════════════════════════════════════════════════════════════════
import { useState, useEffect } from 'react';

export const useTindaStore = () => {
  const [snap, setSnap] = useState(getSnapshot);

  useEffect(() => {
    const unsub = subscribe(setSnap);
    return unsub;
  }, []);

  return snap;
};