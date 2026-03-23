import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, Image, SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import NetInfo from '@react-native-community/netinfo';
import { Ionicons } from '@expo/vector-icons';
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, serverTimestamp, query, orderBy,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../AuthContext';
import { SPACING } from '../theme';
import { Badge, MiniBar, PageTitle } from '../components/ui';
import { s, sk, ms } from './styles/Inventory';
import { G } from './styles/theme.js';

// ── Autocomplete styles ────────────────────────────────────────────────────────
const ac = {
  inputIcon: {
    position: 'absolute',
    right: 10, top: 0, bottom: 0,
    justifyContent: 'center',
  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 14, marginTop: 6,
    borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.12)',
    zIndex: 999, overflow: 'hidden',
    elevation: 6,
    shadowColor: '#0A2230',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12, shadowRadius: 12,
  },
  dropRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12,
  },
  logoWrap: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', marginRight: 12,
    borderWidth: 1, borderColor: 'rgba(38,70,83,0.08)',
  },
  logo: { width: 26, height: 26 },
  dropName: { fontSize: 14, fontWeight: '700', color: '#111827' },
  dropMeta: { fontSize: 12, color: '#6B7280', marginTop: 1, fontWeight: '500' },
  sep: { height: 1, backgroundColor: '#F3F4F6', marginHorizontal: 12 },
};

// ── Constants ──────────────────────────────────────────────────────────────────
const CATEGORIES = [
  'All', 'Beverages', 'Snacks', 'Condiments',
  'Personal Care', 'Canned Goods', 'Rice & Grains', 'Others',
];

const CATEGORY_ICONS = {
  'Beverages':    'cafe-outline',
  'Snacks':       'fast-food-outline',
  'Condiments':   'nutrition-outline',
  'Personal Care':'sparkles-outline',
  'Canned Goods': 'layers-outline',
  'Rice & Grains':'leaf-outline',
  'Others':       'cube-outline',
};

const ALL_ICON = 'grid-outline';

// ── Cache config ───────────────────────────────────────────────────────────────
// Products cached locally for 7 days after last successful sync.
// A background sync is triggered automatically if the last sync was > 3 days ago,
// keeping Firebase in sync well before the 7-day window expires.
const CACHE_TTL_MS      = 7 * 24 * 60 * 60 * 1000;  // 7 days  → show cached data
const SYNC_INTERVAL_MS  = 3 * 24 * 60 * 60 * 1000;  // 3 days  → re-sync proactively

const getStatus = (stock, low) => {
  if (stock <= 0)   return 'Out of Stock';
  if (stock <= low) return 'Low Stock';
  return 'In Stock';
};

// ── Storage helpers ────────────────────────────────────────────────────────────
const PRODUCTS_KEY   = (uid) => `tindahero_products_${uid}`;
const PENDING_KEY    = (uid) => `tindahero_pending_${uid}`;
const CACHE_META_KEY = (uid) => `tindahero_cache_meta_${uid}`;

// Persist product list to AsyncStorage.
const saveLocal = async (uid, products) => {
  try { await AsyncStorage.setItem(PRODUCTS_KEY(uid), JSON.stringify(products)); } catch {}
};

// Persist cache metadata (timestamps) after a successful Firebase sync.
const saveCacheMeta = async (uid) => {
  try {
    const now = Date.now();
    await AsyncStorage.setItem(CACHE_META_KEY(uid), JSON.stringify({
      lastSynced: now,
      expiresAt:  now + CACHE_TTL_MS,
    }));
  } catch {}
};

const loadCacheMeta = async (uid) => {
  try {
    const d = await AsyncStorage.getItem(CACHE_META_KEY(uid));
    return d ? JSON.parse(d) : null;
  } catch { return null; }
};

/**
 * Loads locally cached products and returns them together with cache health flags.
 *
 * Returns:
 *   products     – array of product objects (empty if cache expired or never written)
 *   cacheExpired – true when the 7-day window has passed; UI shows a warning
 *   needsSync    – true when no sync has happened or last sync is > 3 days ago
 *   lastSynced   – ms timestamp of last successful sync, or null
 */
const loadLocal = async (uid) => {
  try {
    const raw  = await AsyncStorage.getItem(PRODUCTS_KEY(uid));
    const meta = await loadCacheMeta(uid);
    const products = raw ? JSON.parse(raw) : [];
    const now  = Date.now();

    if (!meta) {
      // First ever run — no sync has occurred yet.
      return { products, cacheExpired: false, needsSync: true, lastSynced: null };
    }

    const cacheExpired = now > meta.expiresAt;   // > 7 days → stale
    const needsSync    = (now - meta.lastSynced) > SYNC_INTERVAL_MS; // > 3 days

    return {
      products: cacheExpired ? [] : products,   // don't show 7-day-old data silently
      cacheExpired,
      needsSync,
      lastSynced: meta.lastSynced,
    };
  } catch {
    // AsyncStorage read error — return empty but don't crash.
    return { products: [], cacheExpired: false, needsSync: true, lastSynced: null };
  }
};

const loadPending = async (uid) => {
  try { const d = await AsyncStorage.getItem(PENDING_KEY(uid)); return d ? JSON.parse(d) : []; }
  catch { return []; }
};
const savePending = async (uid, queue) => {
  try { await AsyncStorage.setItem(PENDING_KEY(uid), JSON.stringify(queue)); } catch {}
};

const withTimeout = (promise, ms_ = 5000) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms_)),
  ]);

// ── Skeleton ───────────────────────────────────────────────────────────────────
const SkeletonRow = () => (
  <View style={sk.row}>
    <View style={sk.emoji} />
    <View style={sk.main}>
      <View style={sk.line1} />
      <View style={sk.line2} />
      <View style={sk.bar} />
    </View>
    <View style={sk.right}>
      <View style={sk.price} />
      <View style={sk.badge} />
    </View>
  </View>
);

const SkeletonList = () => (
  <View style={s.listCard}>
    <View style={s.listHeader}>
      <View style={s.listHeaderLeft}>
        <View style={s.listHeaderDot} />
        <View style={sk.headerLine} />
      </View>
    </View>
    {[1, 2, 3, 4].map(i => (
      <View key={i}>
        <SkeletonRow />
        {i < 4 && <View style={s.sep} />}
      </View>
    ))}
  </View>
);

// ── Supplier Autocomplete ──────────────────────────────────────────────────────
function useCompanySuggest(queryText, isOnline) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading]         = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const trimmed = queryText.trim();
    if (trimmed.length < 2 || !isOnline) { setSuggestions([]); setLoading(false); return; }

    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const url  = `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(trimmed)}`;
        const res  = await fetch(url);
        const json = await res.json();
        setSuggestions(Array.isArray(json) ? json.slice(0, 5) : []);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timerRef.current);
  }, [queryText, isOnline]);

  const clear = useCallback(() => setSuggestions([]), []);
  return { suggestions, loading, clear };
}

function SupplierAutocomplete({ value, onChange, onSelect, isOnline }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const { suggestions, loading, clear } = useCompanySuggest(value, isOnline);

  const handleTextChange = (text) => { onChange(text); setShowDropdown(true); };
  const handleSelect = (company) => { onChange(company.name); onSelect?.(company); setShowDropdown(false); clear(); };
  const handleBlur   = () => { setTimeout(() => setShowDropdown(false), 150); };
  const showList = showDropdown && (loading || suggestions.length > 0);

  return (
    <View style={ms.field}>
      <Text style={ms.label}>Supplier</Text>
      <View style={{ position: 'relative' }}>
        <TextInput
          style={[ms.input, { paddingRight: 38 }]}
          placeholder="e.g. Coca-Cola PH (optional)"
          value={value}
          onChangeText={handleTextChange}
          onFocus={() => setShowDropdown(true)}
          onBlur={handleBlur}
          autoCapitalize="words"
        />
        <View style={ac.inputIcon}>
          {loading ? (
            <ActivityIndicator size="small" color={G.muted} />
          ) : value.length > 0 ? (
            <TouchableOpacity
              onPress={() => { onChange(''); clear(); }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={17} color={G.muted} />
            </TouchableOpacity>
          ) : (
            <Ionicons name="business-outline" size={17} color={G.muted} />
          )}
        </View>
      </View>

      {showList && (
        <View style={ac.dropdown}>
          {loading && suggestions.length === 0 ? (
            <View style={ac.dropRow}>
              <ActivityIndicator size="small" color={G.muted} />
              <Text style={[ac.dropMeta, { marginLeft: 8 }]}>Searching companies…</Text>
            </View>
          ) : (
            suggestions.map((item, index) => (
              <View key={item.domain}>
                <TouchableOpacity style={ac.dropRow} onPress={() => handleSelect(item)} activeOpacity={0.7}>
                  <View style={ac.logoWrap}>
                    <Image source={{ uri: item.logo }} style={ac.logo} resizeMode="contain" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={ac.dropName} numberOfLines={1}>{item.name}</Text>
                    <Text style={ac.dropMeta} numberOfLines={1}>{item.domain}</Text>
                  </View>
                  <Ionicons name="arrow-forward-outline" size={13} color={G.muted} />
                </TouchableOpacity>
                {index < suggestions.length - 1 && <View style={ac.sep} />}
              </View>
            ))
          )}
        </View>
      )}
    </View>
  );
}

// ── Product Form Modal ─────────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: '', sku: '', price: '', cost: '',
  stock: '', low: '', category: 'Beverages', supplier: '',
};

function ProductFormModal({ visible, onClose, onSave, editItem, isOnline }) {
  const [form, setForm]                       = useState(EMPTY_FORM);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    if (visible) {
      setSelectedCompany(null);
      setForm(editItem ? {
        name:     editItem.name      || '',
        sku:      editItem.sku       || '',
        price:    String(editItem.price  || ''),
        cost:     String(editItem.cost   || ''),
        stock:    String(editItem.stock  || ''),
        low:      String(editItem.low    || ''),
        category: editItem.category  || 'Beverages',
        supplier: editItem.supplier  || '',
      } : EMPTY_FORM);
    }
  }, [visible, editItem]);

  const set = useCallback((key, val) => setForm(f => ({ ...f, [key]: val })), []);

  const handleSave = () => {
    if (!form.name.trim())  { Alert.alert('Required', 'Product name is required.'); return; }
    if (!form.price.trim()) { Alert.alert('Required', 'Selling price is required.'); return; }
    if (!form.stock.trim()) { Alert.alert('Required', 'Stock quantity is required.'); return; }

    const price = parseFloat(form.price);
    const cost  = parseFloat(form.cost  || '0');
    const stock = parseInt(form.stock);
    const low   = parseInt(form.low   || '5');

    if (isNaN(price) || price < 0) { Alert.alert('Invalid', 'Enter a valid price.'); return; }
    if (isNaN(stock) || stock < 0) { Alert.alert('Invalid', 'Enter a valid stock number.'); return; }

    onClose();
    onSave({
      name:         form.name.trim(),
      sku:          form.sku.trim().toUpperCase(),
      price, cost, stock, low,
      category:     form.category,
      categoryIcon: CATEGORY_ICONS[form.category] || 'cube-outline',
      supplier:     form.supplier.trim(),
      supplierLogo: selectedCompany?.logo || editItem?.supplierLogo || null,
      status:       getStatus(stock, low),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: 'flex-end' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={ms.overlay}>
          <View style={ms.sheet}>
            <View style={ms.handle} />

            {/* ── Header ── */}
            <View style={ms.header}>
              <View style={ms.headerLeft}>
                <View style={ms.headerIconWrap}>
                  <Ionicons
                    name={editItem ? 'create-outline' : 'add-circle-outline'}
                    size={18} color={G.g3} />
                </View>
                <Text style={ms.title}>{editItem ? 'Edit Product' : 'New Product'}</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
                <Ionicons name="close" size={16} color={G.muted} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={ms.body}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}>

              {/* ── Basic info ── */}
              <Text style={ms.sectionLabel}>Product Info</Text>

              <View style={ms.field}>
                <Text style={ms.label}>
                  {'Product Name '}
                  <Text style={ms.req}>*</Text>
                </Text>
                <TextInput
                  style={ms.input}
                  placeholder="e.g. Coca-Cola 1.5L"
                  value={form.name}
                  onChangeText={v => set('name', v)}
                  autoCapitalize="words" />
              </View>

              <View style={ms.field}>
                <Text style={ms.label}>SKU Code</Text>
                <TextInput
                  style={ms.input}
                  placeholder="e.g. BEV-001 (optional)"
                  value={form.sku}
                  onChangeText={v => set('sku', v)}
                  autoCapitalize="characters" />
              </View>

              <SupplierAutocomplete
                value={form.supplier}
                onChange={v => set('supplier', v)}
                onSelect={(company) => setSelectedCompany(company)}
                isOnline={isOnline}
              />

              {/* ── Pricing ── */}
              <View style={ms.sectionDivider} />
              <Text style={ms.sectionLabel}>Pricing</Text>

              <View style={ms.row2}>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>
                    {'Selling Price (₱) '}
                    <Text style={ms.req}>*</Text>
                  </Text>
                  <TextInput
                    style={ms.input}
                    placeholder="0.00"
                    value={form.price}
                    onChangeText={v => set('price', v)}
                    keyboardType="decimal-pad" />
                </View>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>Cost Price (₱)</Text>
                  <TextInput
                    style={ms.input}
                    placeholder="0.00"
                    value={form.cost}
                    onChangeText={v => set('cost', v)}
                    keyboardType="decimal-pad" />
                </View>
              </View>

              {/* ── Stock ── */}
              <View style={ms.sectionDivider} />
              <Text style={ms.sectionLabel}>Stock</Text>

              <View style={ms.row2}>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>
                    {'Stock Qty '}
                    <Text style={ms.req}>*</Text>
                  </Text>
                  <TextInput
                    style={ms.input}
                    placeholder="0"
                    value={form.stock}
                    onChangeText={v => set('stock', v)}
                    keyboardType="number-pad" />
                </View>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>Low Stock Alert</Text>
                  <TextInput
                    style={ms.input}
                    placeholder="5"
                    value={form.low}
                    onChangeText={v => set('low', v)}
                    keyboardType="number-pad" />
                </View>
              </View>

              {/* ── Category ── */}
              <View style={ms.sectionDivider} />
              <Text style={ms.sectionLabel}>Category</Text>

              <View style={ms.field}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={ms.catRow}>
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <TouchableOpacity
                        key={c}
                        onPress={() => set('category', c)}
                        style={[ms.catChip, form.category === c && ms.catChipActive]}>
                        <Ionicons
                          name={CATEGORY_ICONS[c] || 'cube-outline'}
                          size={13}
                          color={form.category === c ? '#fff' : G.muted} />
                        <Text style={[ms.catChipText, form.category === c && ms.catChipTextActive]}>
                          {c}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={{ height: 24 }} />
            </ScrollView>

            <View style={ms.footer}>
              <TouchableOpacity onPress={onClose} style={ms.cancelBtn}>
                <Text style={ms.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} style={ms.saveBtn}>
                <View style={ms.saveBtnInner}>
                  <Ionicons
                    name={editItem ? 'checkmark-outline' : 'save-outline'}
                    size={16} color={G.white} />
                  <Text style={ms.saveText}>{editItem ? 'Update' : 'Save Product'}</Text>
                </View>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Product Row ────────────────────────────────────────────────────────────────
const ProductRow = React.memo(({ item, onEdit, onDelete }) => {
  const low = item.low || 5;
  const barColor = item.stock <= 0   ? G.red
    : item.stock <= low ? '#F59E0B' : G.g3;

  return (
    <View style={s.row}>
      <View style={s.rowEmoji}>
        {item.supplierLogo ? (
          <Image
            source={{ uri: item.supplierLogo }}
            style={{ width: 28, height: 28, borderRadius: 7 }}
            resizeMode="contain"
          />
        ) : (
          <Ionicons
            name={item.categoryIcon || CATEGORY_ICONS[item.category] || 'cube-outline'}
            size={22}
            color={G.g3} />
        )}
      </View>

      <View style={s.rowMain}>
        <Text style={s.rowName} numberOfLines={1}>{item.name}</Text>
        <Text style={s.rowMeta} numberOfLines={1}>
          {[item.sku, item.supplier || item.category].filter(Boolean).join(' · ')}
        </Text>
        <MiniBar value={Math.max(item.stock, 0)} max={Math.max(low * 3, 1)} color={barColor} />
        <Text style={s.rowStock}>{item.stock} units</Text>
      </View>

      <View style={s.rowRight}>
        <Text style={s.rowPrice}>₱{item.price}</Text>
        <Badge label={getStatus(item.stock, low)} />
        <View style={s.rowActions}>
          <TouchableOpacity
            onPress={() => onEdit(item)}
            style={s.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="create-outline" size={16} color={G.g3} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDelete(item)}
            style={s.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="trash-outline" size={16} color={G.red} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

// ── Main Screen ────────────────────────────────────────────────────────────────
export default function InventoryScreen() {
  const { user } = useAuth();
  const [products, setProducts]         = useState([]);
  const [firstLoad, setFirstLoad]       = useState(true);
  const [refreshing, setRefreshing]     = useState(false);
  const [bgSyncing, setBgSyncing]       = useState(false);
  const [isOnline, setIsOnline]         = useState(true);
  const [search, setSearch]             = useState('');
  const [cat, setCat]                   = useState('All');
  const [modal, setModal]               = useState(false);
  const [editItem, setEditItem]         = useState(null);
  // ── NEW: cache health state ──
  const [cacheExpired, setCacheExpired] = useState(false);
  const [lastSynced, setLastSynced]     = useState(null);

  const productsRef  = useRef(products);
  const isSyncingRef = useRef(false);
  const isOnlineRef  = useRef(true);

  useEffect(() => { productsRef.current = products; }, [products]);

  // ── Network listener ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    const unsubscribe = NetInfo.addEventListener(async state => {
      const connected = !!(state.isConnected && state.isInternetReachable !== false);
      if (connected) {
        setIsOnline(true);
        const wasOffline = !isOnlineRef.current;
        isOnlineRef.current = true;
        const pending = await loadPending(user.uid);
        // Sync when coming back online or when there are pending writes.
        if (wasOffline || pending.length > 0) silentCloudSync();
      } else {
        setIsOnline(false);
        isOnlineRef.current = false;
      }
    });
    return () => unsubscribe();
  }, [user]);

  // ── Boot ──────────────────────────────────────────────────────────────────────
  useEffect(() => { if (!user) return; initLoad(); }, [user]);

  const initLoad = async () => {
    // 1. Always paint the screen immediately from the local cache.
    //    loadLocal now returns cache health metadata so we can decide what to do next.
    const { products: local, cacheExpired: expired, needsSync, lastSynced: ts } =
      await loadLocal(user.uid);

    setProducts(local);
    setCacheExpired(expired);
    setLastSynced(ts);
    setFirstLoad(false);

    // 2. Kick off a cloud sync:
    //    - Always, if the cache is expired or has never been synced.
    //    - Proactively, if > 3 days have passed since the last sync (needsSync = true).
    //    - Otherwise silently in the background for fresh data.
    silentCloudSync();
  };

  // ── Cloud sync ────────────────────────────────────────────────────────────────
  // On success: merges remote + local-pending, persists to AsyncStorage,
  // and stamps cache metadata (lastSynced + expiresAt).
  const silentCloudSync = async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    setBgSyncing(true);
    try {
      const q        = query(collection(db, 'users', user.uid, 'products'), orderBy('createdAt', 'desc'));
      const snapshot = await withTimeout(getDocs(q), 5000);
      const remote   = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      const current  = productsRef.current;
      const pendingLocal = current.filter(p => p.pendingSync);
      const merged = [
        ...pendingLocal,
        ...remote.filter(r => !pendingLocal.find(p => p.id === r.id)),
      ];
      setProducts(merged);
      await saveLocal(user.uid, merged);

      // ── Stamp the cache after every successful sync ──────────────────────────
      // This resets the 7-day TTL and the 3-day needsSync window.
      await saveCacheMeta(user.uid);
      setCacheExpired(false);
      setLastSynced(Date.now());
      // ────────────────────────────────────────────────────────────────────────

      setIsOnline(true);
      isOnlineRef.current = true;
      await flushPendingQueue();
    } catch {
      // Sync failed (offline or timeout) — keep whatever is already in state.
      // The locally cached products are unaffected; they remain visible.
      setIsOnline(false);
      isOnlineRef.current = false;
    } finally {
      setBgSyncing(false);
      isSyncingRef.current = false;
    }
  };

  // ── Flush offline queue ───────────────────────────────────────────────────────
  const flushPendingQueue = async () => {
    const queue = await loadPending(user.uid);
    if (!queue.length) return;
    const failed = [];
    for (const op of queue) {
      try {
        if (op.type === 'add') {
          const ref = await withTimeout(
            addDoc(collection(db, 'users', user.uid, 'products'),
              { ...op.data, createdAt: serverTimestamp() }), 5000);
          const local   = await loadLocal(user.uid).then(r => r.products);
          const updated = local.map(p => p.id === op.tempId ? { ...p, id: ref.id, pendingSync: false } : p);
          setProducts(updated); await saveLocal(user.uid, updated);
        } else if (op.type === 'update') {
          await withTimeout(updateDoc(doc(db, 'users', user.uid, 'products', op.id), { ...op.data }), 5000);
          const local   = await loadLocal(user.uid).then(r => r.products);
          const updated = local.map(p => p.id === op.id ? { ...p, pendingSync: false } : p);
          setProducts(updated); await saveLocal(user.uid, updated);
        } else if (op.type === 'delete') {
          if (!op.id.startsWith('temp_'))
            await withTimeout(deleteDoc(doc(db, 'users', user.uid, 'products', op.id)), 5000);
        }
      } catch { failed.push(op); }
    }
    await savePending(user.uid, failed);
  };

  // ── CRUD helpers ──────────────────────────────────────────────────────────────
  const tryFirestoreAdd = async (tempId, data) => {
    try {
      const ref = await withTimeout(
        addDoc(collection(db, 'users', user.uid, 'products'), { ...data, createdAt: serverTimestamp() }), 5000);
      const local   = await loadLocal(user.uid).then(r => r.products);
      const updated = local.map(p => p.id === tempId ? { ...p, id: ref.id, pendingSync: false } : p);
      setProducts(updated); await saveLocal(user.uid, updated);
    } catch {
      const queue = await loadPending(user.uid);
      await savePending(user.uid, [...queue, { type: 'add', tempId, data }]);
      isOnlineRef.current = false; setIsOnline(false);
    }
  };

  const tryFirestoreUpdate = async (id, data) => {
    try {
      await withTimeout(updateDoc(doc(db, 'users', user.uid, 'products', id), { ...data }), 5000);
      const local   = await loadLocal(user.uid).then(r => r.products);
      const updated = local.map(p => p.id === id ? { ...p, pendingSync: false } : p);
      setProducts(updated); await saveLocal(user.uid, updated);
    } catch {
      const queue = await loadPending(user.uid);
      await savePending(user.uid, [...queue, { type: 'update', id, data }]);
      isOnlineRef.current = false; setIsOnline(false);
    }
  };

  const tryFirestoreDelete = async (id) => {
    try {
      if (!id.startsWith('temp_'))
        await withTimeout(deleteDoc(doc(db, 'users', user.uid, 'products', id)), 5000);
    } catch {
      const queue = await loadPending(user.uid);
      await savePending(user.uid, [...queue, { type: 'delete', id }]);
      isOnlineRef.current = false; setIsOnline(false);
    }
  };

  const handleAdd = useCallback((data) => {
    const tempId  = `temp_${Date.now()}`;
    const newItem = { id: tempId, ...data, createdAt: new Date().toISOString(), pendingSync: true };
    const updated = [newItem, ...productsRef.current];
    setProducts(updated); saveLocal(user.uid, updated);
    tryFirestoreAdd(tempId, data);
  }, [user]);

  const handleEdit = useCallback((data) => {
    const updated = productsRef.current.map(p =>
      p.id === editItem.id ? { ...p, ...data, updatedAt: new Date().toISOString(), pendingSync: true } : p
    );
    setProducts(updated); saveLocal(user.uid, updated);
    setEditItem(null); tryFirestoreUpdate(editItem.id, data);
  }, [editItem, user]);

  const handleDelete = useCallback((item) => {
    Alert.alert('Delete Product', `Remove "${item.name}" from inventory?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => {
          const updated = productsRef.current.filter(p => p.id !== item.id);
          setProducts(updated); saveLocal(user.uid, updated);
          tryFirestoreDelete(item.id);
        },
      },
    ]);
  }, [user]);

  const onRefresh  = useCallback(async () => { setRefreshing(true); await silentCloudSync(); setRefreshing(false); }, []);
  const openEdit   = useCallback((item) => { setEditItem(item); setModal(true); }, []);
  const closeModal = useCallback(() => { setModal(false); setEditItem(null); }, []);

  // ── Derived ───────────────────────────────────────────────────────────────────
  const filtered = useMemo(() =>
    products.filter(p =>
      (cat === 'All' || p.category === cat) &&
      p.name.toLowerCase().includes(search.toLowerCase())
    ), [products, cat, search]);

  const counts = useMemo(() => ({
    inStock:  products.filter(p => (p.stock || 0) > (p.low || 5)).length,
    lowStock: products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) <= (p.low || 5)).length,
    outStock: products.filter(p => (p.stock || 0) <= 0).length,
  }), [products]);

  const pendingCount = useMemo(() => products.filter(p => p.pendingSync).length, [products]);

  // ── Cache age label (e.g. "2 days ago") for the offline banner ───────────────
  const cacheAgeLabel = useMemo(() => {
    if (!lastSynced) return null;
    const diffMs   = Date.now() - lastSynced;
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const diffHrs  = Math.floor(diffMs / (60 * 60 * 1000));
    if (diffDays >= 1) return `${diffDays}d ago`;
    if (diffHrs  >= 1) return `${diffHrs}h ago`;
    return 'just now';
  }, [lastSynced]);

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            colors={[G.g3]} tintColor={G.g3} />
        }>

        <PageTitle title="Inventory" subtitle="Manage your tindahan's products" />

        {/* ── Sync / cache banners ─────────────────────────────────────────────── */}
        {cacheExpired ? (
          // Cache > 7 days old — data may be stale; nudge user to connect.
          <View style={[s.offlineBanner, { borderColor: '#991B1B', backgroundColor: '#FEF2F2' }]}>
            <Ionicons name="warning-outline" size={15} color="#991B1B" />
            <Text style={[s.offlineText, { color: '#991B1B', flex: 1 }]}>
              {'Offline cache expired · Connect to refresh your inventory'}
            </Text>
          </View>
        ) : !isOnline ? (
          // Offline within the 7-day window — safe to show cached data.
          <View style={s.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={15} color="#92400E" />
            <Text style={s.offlineText}>
              {'Offline'}
              {cacheAgeLabel ? ` · Synced ${cacheAgeLabel}` : ''}
              {pendingCount > 0
                ? ` · ${pendingCount} change${pendingCount > 1 ? 's' : ''} pending`
                : ' · Showing cached data'}
            </Text>
          </View>
        ) : bgSyncing ? (
          <View style={s.syncBanner}>
            <ActivityIndicator color={G.g3} size="small" />
            <Text style={s.syncText}>Syncing to cloud…</Text>
          </View>
        ) : pendingCount === 0 ? (
          <View style={s.onlineBanner}>
            <Ionicons name="cloud-done-outline" size={14} color={G.g3} />
            <Text style={s.onlineText}>
              {'All changes synced'}
              {cacheAgeLabel ? ` · ${cacheAgeLabel}` : ''}
            </Text>
          </View>
        ) : null}

        {/* ── Summary pills ── */}
        <View style={s.pills}>
          {[
            { label: 'In Stock',  count: counts.inStock,  colors: ['#1A5C52', '#2A9D8F'], shadow: '#1B3A45' },
            { label: 'Low Stock', count: counts.lowStock, colors: ['#B45309', '#F59E0B'], shadow: '#92400E' },
            { label: 'Out',       count: counts.outStock, colors: ['#991B1B', '#EF4444'], shadow: '#7F1D1D' },
          ].map(p => (
            <View key={p.label} style={[s.pill, { shadowColor: p.shadow }]}>
              <LinearGradient colors={p.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <View style={s.pillInner}>
                  <Text style={s.pillCount}>{p.count}</Text>
                  <View style={s.pillDivider} />
                  <Text style={s.pillLabel}>{p.label}</Text>
                </View>
              </LinearGradient>
            </View>
          ))}
        </View>

        {/* ── Search bar ── */}
        <View style={s.searchBar}>
          <Ionicons name="search-outline" size={16} color={G.muted} />
          <TextInput
            style={s.searchInput}
            placeholder="Search products…"
            placeholderTextColor={G.gray}
            value={search}
            onChangeText={setSearch} />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color={G.gray} />
            </TouchableOpacity>
          )}
        </View>

        {/* ── Category chips ── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll}>
          {CATEGORIES.map(c => (
            <TouchableOpacity
              key={c}
              onPress={() => setCat(c)}
              style={[s.catChip, cat === c && s.catChipActive]}>
              <Ionicons
                name={c === 'All' ? ALL_ICON : (CATEGORY_ICONS[c] || 'cube-outline')}
                size={13}
                color={cat === c ? '#fff' : G.muted} />
              <Text style={[s.catText, cat === c && s.catTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Product list ── */}
        {firstLoad ? <SkeletonList /> : (
          <View style={s.listCard}>
            <View style={s.listHeader}>
              <View style={s.listHeaderLeft}>
                <View style={s.listHeaderDot} />
                <Text style={s.listTitle}>
                  {`${filtered.length} product${filtered.length !== 1 ? 's' : ''}${cat !== 'All' ? ` in ${cat}` : ''}`}
                </Text>
              </View>
              <View style={s.listSubRow}>
                <Ionicons name="arrow-down-outline" size={11} color={G.gray} />
                <Text style={s.listSub}>Pull to sync</Text>
              </View>
            </View>

            {filtered.length === 0 ? (
              <View style={s.empty}>
                <View style={{
                  width: 72, height: 72, borderRadius: 22,
                  backgroundColor: G.g7,
                  alignItems: 'center', justifyContent: 'center',
                  marginBottom: 16,
                  borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.10)',
                }}>
                  <Ionicons
                    name={
                      cacheExpired ? 'cloud-offline-outline'
                      : products.length === 0 ? 'cube-outline'
                      : 'search-outline'
                    }
                    size={34} color={G.gray} />
                </View>
                <Text style={s.emptyTitle}>
                  {cacheExpired
                    ? 'Cache expired'
                    : products.length === 0 ? 'No products yet'
                    : 'No results found'}
                </Text>
                <Text style={s.emptyText}>
                  {cacheExpired
                    ? 'Connect to the internet to reload your inventory.'
                    : products.length === 0
                    ? 'Tap + to add your first product!'
                    : 'Try a different search or category.'}
                </Text>
              </View>
            ) : (
              filtered.map((item, i) => (
                <View key={item.id}>
                  <ProductRow item={item} onEdit={openEdit} onDelete={handleDelete} />
                  {item.pendingSync && (
                    <View style={s.pendingBadge}>
                      <Ionicons name="time-outline" size={11} color="#92400E" />
                      <Text style={s.pendingText}>Pending sync</Text>
                    </View>
                  )}
                  {i < filtered.length - 1 && <View style={s.sep} />}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* ── FAB ── */}
      <TouchableOpacity style={s.fab} onPress={() => setModal(true)} activeOpacity={0.85}>
        <Ionicons name="add" size={30} color={G.white} />
      </TouchableOpacity>

      <ProductFormModal
        visible={modal}
        onClose={closeModal}
        onSave={editItem ? handleEdit : handleAdd}
        editItem={editItem}
        isOnline={isOnline}
      />
    </View>
  );
}