import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, FlatList,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import {
  collection, addDoc, getDocs, serverTimestamp,
  query, orderBy, doc, updateDoc,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../AuthContext';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';
import { PageTitle } from '../components/ui';

// ── Storage helpers ────────────────────────────────────────────────────────────
const SALES_KEY    = (uid) => `tindahero_sales_${uid}`;
const PRODUCTS_KEY = (uid) => `tindahero_products_${uid}`;
const PENDING_KEY  = (uid) => `tindahero_sales_pending_${uid}`;

const saveLocal = async (key, data) => {
  try { await AsyncStorage.setItem(key, JSON.stringify(data)); } catch {}
};
const loadLocal = async (key) => {
  try {
    const d = await AsyncStorage.getItem(key);
    return d ? JSON.parse(d) : [];
  } catch { return []; }
};
const withTimeout = (promise, ms = 5000) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);

// ── Helpers ────────────────────────────────────────────────────────────────────
const PAYMENT_METHODS = ['Cash', 'GCash', 'Maya', 'Credit'];
const PAYMENT_ICONS   = { Cash: '💵', GCash: '📱', Maya: '💙', Credit: '📒' };

const formatDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
};
const formatTime = (iso) => {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
};
const isToday = (iso) => {
  const d   = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString();
};
const isThisWeek = (iso) => {
  const d    = new Date(iso);
  const now  = new Date();
  const diff = (now - d) / (1000 * 60 * 60 * 24);
  return diff <= 7;
};

// ── Record Sale Modal ──────────────────────────────────────────────────────────
function RecordSaleModal({ visible, onClose, onSave, products }) {
  const [step, setStep]         = useState(1); // 1=pick product, 2=qty+payment
  const [selected, setSelected] = useState(null);
  const [qty, setQty]           = useState('1');
  const [payment, setPayment]   = useState('Cash');
  const [note, setNote]         = useState('');
  const [search, setSearch]     = useState('');

  useEffect(() => {
    if (visible) {
      setStep(1); setSelected(null);
      setQty('1'); setPayment('Cash');
      setNote(''); setSearch('');
    }
  }, [visible]);

  const filtered = useMemo(() =>
    products.filter(p =>
      p.stock > 0 &&
      p.name.toLowerCase().includes(search.toLowerCase())
    ), [products, search]);

  const selectProduct = (p) => { setSelected(p); setStep(2); };

  const total = selected ? (parseFloat(qty) || 0) * selected.price : 0;
  const profit = selected
    ? ((selected.price - (selected.cost || 0)) * (parseFloat(qty) || 0))
    : 0;

  const handleSave = () => {
    const q = parseInt(qty);
    if (!q || q <= 0) { Alert.alert('Invalid', 'Enter a valid quantity.'); return; }
    if (q > selected.stock) {
      Alert.alert('Not Enough Stock', `Only ${selected.stock} units available.`); return;
    }
    onClose();
    onSave({
      productId:   selected.id,
      productName: selected.name,
      category:    selected.category,
      emoji:       selected.emoji || '📦',
      qty:         q,
      price:       selected.price,
      cost:        selected.cost || 0,
      total,
      profit,
      payment,
      note:        note.trim(),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={ms.overlay}>
          <View style={ms.sheet}>
            <View style={ms.handle} />

            {/* Header */}
            <View style={ms.header}>
              <View style={ms.headerLeft}>
                {step === 2 && (
                  <TouchableOpacity onPress={() => setStep(1)} style={ms.backBtn}>
                    <Text style={ms.backText}>←</Text>
                  </TouchableOpacity>
                )}
                <Text style={ms.title}>
                  {step === 1 ? '🛒  Select Product' : '💰  Record Sale'}
                </Text>
              </View>
              <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
                <Text style={ms.closeX}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Step 1 — Pick product */}
            {step === 1 && (
              <View style={{ flex: 1 }}>
                <View style={ms.searchWrap}>
                  <Text style={ms.searchIcon}>🔍</Text>
                  <TextInput
                    style={ms.searchInput}
                    placeholder="Search products with stock…"
                    placeholderTextColor={COLORS.gray400}
                    value={search}
                    onChangeText={setSearch}
                  />
                </View>
                {filtered.length === 0 ? (
                  <View style={ms.emptyWrap}>
                    <Text style={ms.emptyEmoji}>📦</Text>
                    <Text style={ms.emptyText}>
                      {products.filter(p => p.stock > 0).length === 0
                        ? 'No products in stock'
                        : 'No products match your search'}
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    data={filtered}
                    keyExtractor={i => i.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={ms.productRow}
                        onPress={() => selectProduct(item)}
                        activeOpacity={0.7}>
                        <View style={ms.productEmoji}>
                          <Text style={{ fontSize: 20 }}>{item.emoji || '📦'}</Text>
                        </View>
                        <View style={ms.productInfo}>
                          <Text style={ms.productName} numberOfLines={1}>{item.name}</Text>
                          <Text style={ms.productMeta}>{item.category} · {item.stock} in stock</Text>
                        </View>
                        <Text style={ms.productPrice}>₱{item.price}</Text>
                      </TouchableOpacity>
                    )}
                    ItemSeparatorComponent={() => <View style={ms.sep} />}
                  />
                )}
              </View>
            )}

            {/* Step 2 — Qty, payment, confirm */}
            {step === 2 && selected && (
              <ScrollView style={ms.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                {/* Selected product summary */}
                <View style={ms.selectedCard}>
                  <Text style={{ fontSize: 28 }}>{selected.emoji || '📦'}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={ms.selectedName}>{selected.name}</Text>
                    <Text style={ms.selectedMeta}>₱{selected.price} per unit · {selected.stock} in stock</Text>
                  </View>
                </View>

                {/* Qty input with +/- buttons */}
                <View style={ms.field}>
                  <Text style={ms.label}>Quantity</Text>
                  <View style={ms.qtyRow}>
                    <TouchableOpacity
                      style={ms.qtyBtn}
                      onPress={() => setQty(q => String(Math.max(1, (parseInt(q) || 1) - 1)))}>
                      <Text style={ms.qtyBtnText}>−</Text>
                    </TouchableOpacity>
                    <TextInput
                      style={ms.qtyInput}
                      value={qty}
                      onChangeText={setQty}
                      keyboardType="number-pad"
                      textAlign="center"
                    />
                    <TouchableOpacity
                      style={ms.qtyBtn}
                      onPress={() => setQty(q => String(Math.min(selected.stock, (parseInt(q) || 0) + 1)))}>
                      <Text style={ms.qtyBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Total preview */}
                <View style={ms.totalCard}>
                  <View style={ms.totalRow}>
                    <Text style={ms.totalLabel}>Total</Text>
                    <Text style={ms.totalValue}>₱{total.toFixed(2)}</Text>
                  </View>
                  <View style={ms.totalRow}>
                    <Text style={ms.totalLabel}>Profit</Text>
                    <Text style={[ms.totalValue, { color: COLORS.emerald }]}>₱{profit.toFixed(2)}</Text>
                  </View>
                </View>

                {/* Payment method */}
                <View style={ms.field}>
                  <Text style={ms.label}>Payment Method</Text>
                  <View style={ms.paymentRow}>
                    {PAYMENT_METHODS.map(m => (
                      <TouchableOpacity
                        key={m}
                        onPress={() => setPayment(m)}
                        style={[ms.payChip, payment === m && ms.payChipActive]}>
                        <Text style={ms.payIcon}>{PAYMENT_ICONS[m]}</Text>
                        <Text style={[ms.payText, payment === m && ms.payTextActive]}>{m}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Note */}
                <View style={ms.field}>
                  <Text style={ms.label}>Note (optional)</Text>
                  <TextInput
                    style={ms.input}
                    placeholder="e.g. Regular customer, bulk order…"
                    placeholderTextColor={COLORS.gray400}
                    value={note}
                    onChangeText={setNote}
                    autoCapitalize="sentences"
                  />
                </View>
                <View style={{ height: 24 }} />
              </ScrollView>
            )}

            {/* Footer */}
            {step === 2 && (
              <View style={ms.footer}>
                <TouchableOpacity onPress={onClose} style={ms.cancelBtn}>
                  <Text style={ms.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSave} style={ms.saveBtn}>
                  <Text style={ms.saveText}>Confirm Sale · ₱{total.toFixed(2)}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Sale Row ───────────────────────────────────────────────────────────────────
const SaleRow = React.memo(({ item }) => (
  <View style={s.saleRow}>
    <View style={s.saleEmoji}>
      <Text style={{ fontSize: 20 }}>{item.emoji || '🛒'}</Text>
    </View>
    <View style={s.saleMain}>
      <Text style={s.saleName} numberOfLines={1}>{item.productName}</Text>
      <Text style={s.saleMeta}>
        {item.qty} × ₱{item.price} · {PAYMENT_ICONS[item.payment]} {item.payment}
      </Text>
      {item.note ? <Text style={s.saleNote}>"{item.note}"</Text> : null}
    </View>
    <View style={s.saleRight}>
      <Text style={s.saleTotal}>₱{item.total?.toFixed(2)}</Text>
      <Text style={s.saleTime}>{formatTime(item.createdAt)}</Text>
      {item.pendingSync && <Text style={s.salePending}>⏳</Text>}
    </View>
  </View>
));

// ── Summary Card ───────────────────────────────────────────────────────────────
function SummaryCard({ sales }) {
  const todaySales  = sales.filter(s => isToday(s.createdAt));
  const todayTotal  = todaySales.reduce((sum, s) => sum + (s.total  || 0), 0);
  const todayProfit = todaySales.reduce((sum, s) => sum + (s.profit || 0), 0);
  const weekTotal   = sales.filter(s => isThisWeek(s.createdAt))
                           .reduce((sum, s) => sum + (s.total || 0), 0);

  return (
    <View style={s.summaryCard}>
      <Text style={s.summaryTitle}>Today's Summary</Text>
      <View style={s.summaryRow}>
        <View style={s.summaryItem}>
          <Text style={s.summaryValue}>₱{todayTotal.toFixed(2)}</Text>
          <Text style={s.summaryLabel}>Revenue</Text>
        </View>
        <View style={s.summaryDivider} />
        <View style={s.summaryItem}>
          <Text style={[s.summaryValue, { color: COLORS.emerald }]}>₱{todayProfit.toFixed(2)}</Text>
          <Text style={s.summaryLabel}>Profit</Text>
        </View>
        <View style={s.summaryDivider} />
        <View style={s.summaryItem}>
          <Text style={s.summaryValue}>{todaySales.length}</Text>
          <Text style={s.summaryLabel}>Transactions</Text>
        </View>
      </View>
      <View style={s.weekRow}>
        <Text style={s.weekLabel}>This week's revenue</Text>
        <Text style={s.weekValue}>₱{weekTotal.toFixed(2)}</Text>
      </View>
    </View>
  );
}

// ── Main Sales Screen ──────────────────────────────────────────────────────────
export default function SalesScreen() {
  const { user } = useAuth();
  const [sales, setSales]         = useState([]);
  const [products, setProducts]   = useState([]);
  const [firstLoad, setFirstLoad] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bgSyncing, setBgSyncing] = useState(false);
  const [isOnline, setIsOnline]   = useState(true);
  const [modal, setModal]         = useState(false);
  const [filter, setFilter]       = useState('Today'); // Today | Week | All

  const salesRef     = useRef(sales);
  const isSyncingRef = useRef(false);
  const isOnlineRef  = useRef(true);

  useEffect(() => { salesRef.current = sales; }, [sales]);

  // ── Network listener ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    const unsub = NetInfo.addEventListener(async state => {
      const connected = !!(state.isConnected && state.isInternetReachable !== false);
      if (connected) {
        setIsOnline(true);
        const wasOffline = !isOnlineRef.current;
        isOnlineRef.current = true;
        const pending = await loadLocal(PENDING_KEY(user.uid));
        if (wasOffline || pending.length > 0) silentCloudSync();
      } else {
        setIsOnline(false);
        isOnlineRef.current = false;
      }
    });
    return () => unsub();
  }, [user]);

  // ── Init load ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    initLoad();
  }, [user]);

  const initLoad = async () => {
    const [localSales, localProducts] = await Promise.all([
      loadLocal(SALES_KEY(user.uid)),
      loadLocal(PRODUCTS_KEY(user.uid)),
    ]);
    setSales(localSales);
    setProducts(localProducts);
    setFirstLoad(false);
    silentCloudSync();
  };

  // ── Silent cloud sync ────────────────────────────────────────────────────────
  const silentCloudSync = async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    setBgSyncing(true);
    try {
      const q        = query(collection(db, 'users', user.uid, 'sales'), orderBy('createdAt', 'desc'));
      const snapshot = await withTimeout(getDocs(q), 5000);
      const remote   = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      const current = salesRef.current;
      const pending = current.filter(s => s.pendingSync);
      const merged  = [...pending, ...remote.filter(r => !pending.find(p => p.id === r.id))];

      setSales(merged);
      await saveLocal(SALES_KEY(user.uid), merged);
      setIsOnline(true);
      isOnlineRef.current = true;
      await flushPendingQueue();

      // Also refresh products (stock may have changed)
      const pSnap    = await withTimeout(getDocs(collection(db, 'users', user.uid, 'products')), 5000);
      const remoteP  = pSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setProducts(remoteP);
      await saveLocal(PRODUCTS_KEY(user.uid), remoteP);

    } catch {
      setIsOnline(false);
      isOnlineRef.current = false;
    } finally {
      setBgSyncing(false);
      isSyncingRef.current = false;
    }
  };

  // ── Flush pending queue ─────────────────────────────────────────────────────
  const flushPendingQueue = async () => {
    const queue = await loadLocal(PENDING_KEY(user.uid));
    if (!queue.length) return;
    const failed = [];
    for (const op of queue) {
      try {
        if (op.type === 'add') {
          const ref = await withTimeout(
            addDoc(collection(db, 'users', user.uid, 'sales'),
              { ...op.data, createdAt: serverTimestamp() }), 5000
          );
          // Deduct stock in Firestore
          if (!op.productId.startsWith('temp_')) {
            await withTimeout(
              updateDoc(doc(db, 'users', user.uid, 'products', op.productId), {
                stock: op.newStock,
              }), 5000
            );
          }
          const local   = await loadLocal(SALES_KEY(user.uid));
          const updated = local.map(s =>
            s.id === op.tempId ? { ...s, id: ref.id, pendingSync: false } : s
          );
          setSales(updated);
          await saveLocal(SALES_KEY(user.uid), updated);
        }
      } catch {
        failed.push(op);
      }
    }
    await saveLocal(PENDING_KEY(user.uid), failed);
  };

  // ── Record sale ─────────────────────────────────────────────────────────────
  const handleSale = useCallback(async (data) => {
    const tempId   = `temp_${Date.now()}`;
    const now      = new Date().toISOString();
    const newSale  = { id: tempId, ...data, createdAt: now, pendingSync: true };
    const newStock = (products.find(p => p.id === data.productId)?.stock || 0) - data.qty;

    // ① Update sales locally — instant
    const updatedSales = [newSale, ...salesRef.current];
    setSales(updatedSales);
    await saveLocal(SALES_KEY(user.uid), updatedSales);

    // ② Deduct stock locally
    const updatedProducts = products.map(p =>
      p.id === data.productId
        ? { ...p, stock: newStock, status: newStock <= 0 ? 'Out of Stock' : newStock <= (p.low || 5) ? 'Low Stock' : 'In Stock' }
        : p
    );
    setProducts(updatedProducts);
    await saveLocal(PRODUCTS_KEY(user.uid), updatedProducts);

    // ③ Try Firestore — fire and forget
    try {
      const ref = await withTimeout(
        addDoc(collection(db, 'users', user.uid, 'sales'),
          { ...data, createdAt: serverTimestamp() }), 5000
      );
      // Deduct stock in Firestore too
      await withTimeout(
        updateDoc(doc(db, 'users', user.uid, 'products', data.productId), {
          stock: newStock,
        }), 5000
      );
      // Replace temp ID
      const latest  = await loadLocal(SALES_KEY(user.uid));
      const synced  = latest.map(s =>
        s.id === tempId ? { ...s, id: ref.id, pendingSync: false } : s
      );
      setSales(synced);
      await saveLocal(SALES_KEY(user.uid), synced);
      setIsOnline(true);
    } catch {
      // Queue for later
      setIsOnline(false);
      isOnlineRef.current = false;
      const queue = await loadLocal(PENDING_KEY(user.uid));
      await saveLocal(PENDING_KEY(user.uid), [
        ...queue,
        { type: 'add', tempId, data, productId: data.productId, newStock },
      ]);
    }
  }, [products, user]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await silentCloudSync();
    setRefreshing(false);
  }, []);

  // ── Filter sales ────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    switch (filter) {
      case 'Today': return sales.filter(s => isToday(s.createdAt));
      case 'Week':  return sales.filter(s => isThisWeek(s.createdAt));
      default:      return sales;
    }
  }, [sales, filter]);

  // Group by date for "All" view
  const grouped = useMemo(() => {
    if (filter !== 'All') return null;
    const groups = {};
    filtered.forEach(s => {
      const key = formatDate(s.createdAt);
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    });
    return Object.entries(groups);
  }, [filtered, filter]);

  const pendingCount = useMemo(() => sales.filter(s => s.pendingSync).length, [sales]);

  // ── Render ──────────────────────────────────────────────────────────────────
  if (firstLoad) {
    return (
      <View style={s.loadingWrap}>
        <ActivityIndicator color={COLORS.primary} size="large" />
        <Text style={s.loadingText}>Loading sales…</Text>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            colors={[COLORS.primary]} tintColor={COLORS.primary} />
        }>

        <PageTitle title="Sales" subtitle="Record and track your transactions" />

        {/* Status banners */}
        {!isOnline ? (
          <View style={s.offlineBanner}>
            <Text style={s.offlineText}>
              📵  Offline · {pendingCount > 0
                ? `${pendingCount} sale${pendingCount > 1 ? 's' : ''} will sync when online`
                : 'Changes saved to device'}
            </Text>
          </View>
        ) : bgSyncing ? (
          <View style={s.syncRow}>
            <ActivityIndicator color={COLORS.primary} size="small" />
            <Text style={s.syncText}>Syncing…</Text>
          </View>
        ) : (
          <View style={s.syncRow}>
            <Text style={s.onlineText}>☁️  All synced</Text>
          </View>
        )}

        {/* Summary card */}
        <SummaryCard sales={sales} />

        {/* Filter tabs */}
        <View style={s.filterTabs}>
          {['Today', 'Week', 'All'].map(f => (
            <TouchableOpacity key={f} onPress={() => setFilter(f)}
              style={[s.filterTab, filter === f && s.filterTabActive]}>
              <Text style={[s.filterText, filter === f && s.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sales list */}
        <View style={s.listCard}>
          <View style={s.listHeader}>
            <Text style={s.listTitle}>
              {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
            </Text>
            <Text style={s.listRevenue}>
              ₱{filtered.reduce((sum, s) => sum + (s.total || 0), 0).toFixed(2)}
            </Text>
          </View>

          {filtered.length === 0 ? (
            <View style={s.empty}>
              <Text style={s.emptyEmoji}>🛒</Text>
              <Text style={s.emptyTitle}>No sales {filter === 'Today' ? 'today' : filter === 'Week' ? 'this week' : 'yet'}</Text>
              <Text style={s.emptyText}>Tap ＋ to record your first sale!</Text>
            </View>
          ) : filter === 'All' && grouped ? (
            grouped.map(([date, items]) => (
              <View key={date}>
                <View style={s.dateHeader}>
                  <Text style={s.dateText}>{date}</Text>
                  <Text style={s.dateSub}>
                    ₱{items.reduce((sum, i) => sum + (i.total || 0), 0).toFixed(2)}
                  </Text>
                </View>
                {items.map((item, i) => (
                  <View key={item.id}>
                    <SaleRow item={item} />
                    {i < items.length - 1 && <View style={s.sep} />}
                  </View>
                ))}
              </View>
            ))
          ) : (
            filtered.map((item, i) => (
              <View key={item.id}>
                <SaleRow item={item} />
                {i < filtered.length - 1 && <View style={s.sep} />}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={s.fab} onPress={() => setModal(true)} activeOpacity={0.85}>
        <Text style={s.fabIcon}>+</Text>
      </TouchableOpacity>

      <RecordSaleModal
        visible={modal}
        onClose={() => setModal(false)}
        onSave={handleSale}
        products={products}
      />
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray50 },
  content: { padding: SPACING.lg, paddingBottom: 120 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: FONTS.sizes.sm, color: COLORS.gray400 },

  offlineBanner: {
    backgroundColor: '#FEF3C7', borderRadius: RADIUS.md, padding: SPACING.sm,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: '#FCD34D',
  },
  offlineText: { fontSize: FONTS.sizes.xs, fontWeight: '600', color: '#92400E', textAlign: 'center' },
  syncRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 },
  syncText: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  onlineText: { fontSize: FONTS.sizes.xs, color: COLORS.emerald, fontWeight: '600' },

  // Summary card
  summaryCard: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.xl,
    padding: SPACING.xl, marginBottom: SPACING.lg,
  },
  summaryTitle: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: 'rgba(255,255,255,0.8)', marginBottom: SPACING.md },
  summaryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.white },
  summaryLabel: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  summaryDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.2)' },
  weekRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: SPACING.md,
  },
  weekLabel: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.7)' },
  weekValue: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: COLORS.white },

  // Filter tabs
  filterTabs: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg, padding: 3,
    marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.gray100,
  },
  filterTab: { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center', borderRadius: RADIUS.md },
  filterTabActive: { backgroundColor: COLORS.primary },
  filterText: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray500 },
  filterTextActive: { color: COLORS.white, fontWeight: '800' },

  // List
  listCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 2,
    overflow: 'hidden',
  },
  listHeader: {
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray100,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  listTitle: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray700 },
  listRevenue: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: COLORS.primary },

  dateHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
    backgroundColor: COLORS.gray50,
  },
  dateText: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.gray600 },
  dateSub:  { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.primary },

  saleRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  saleEmoji: {
    width: 40, height: 40, borderRadius: RADIUS.md, backgroundColor: '#FFFBEB',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  saleMain: { flex: 1, minWidth: 0 },
  saleName: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray800, marginBottom: 2 },
  saleMeta: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  saleNote: { fontSize: FONTS.sizes.xs, color: COLORS.gray400, fontStyle: 'italic', marginTop: 1 },
  saleRight: { alignItems: 'flex-end', gap: 2 },
  saleTotal: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.gray800 },
  saleTime:  { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  salePending: { fontSize: 10 },

  sep: { height: 1, backgroundColor: COLORS.gray50, marginHorizontal: SPACING.lg },
  empty: { paddingVertical: 50, alignItems: 'center', paddingHorizontal: SPACING.xl },
  emptyEmoji: { fontSize: 48, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.gray700, marginBottom: 4 },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.gray400, textAlign: 'center' },

  fab: {
    position: 'absolute', bottom: 90, right: SPACING.lg,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.emerald, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.emerald, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  },
  fabIcon: { fontSize: 28, color: COLORS.white, lineHeight: 32 },
});

const ms = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '90%' },
  handle: { width: 40, height: 4, backgroundColor: COLORS.gray200, borderRadius: 2, alignSelf: 'center', marginTop: 10 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray100,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  backBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.gray100, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 16, color: COLORS.gray700 },
  title: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.gray900 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.gray100, alignItems: 'center', justifyContent: 'center' },
  closeX: { fontSize: FONTS.sizes.sm, color: COLORS.gray600 },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.gray50,
    margin: SPACING.lg, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm, borderWidth: 1, borderColor: COLORS.gray200,
  },
  searchIcon: { fontSize: 14, marginRight: SPACING.sm },
  searchInput: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.gray800 },

  productRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md },
  productEmoji: { width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: '#FFFBEB', alignItems: 'center', justifyContent: 'center' },
  productInfo: { flex: 1 },
  productName: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray800 },
  productMeta: { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 2 },
  productPrice: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.primary },
  sep: { height: 1, backgroundColor: COLORS.gray100, marginHorizontal: SPACING.lg },

  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.gray400, textAlign: 'center' },

  body: { padding: SPACING.xl },
  field: { marginBottom: SPACING.md },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray700, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    fontSize: FONTS.sizes.base, color: COLORS.gray800, backgroundColor: COLORS.gray50,
  },

  selectedCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.lg,
  },
  selectedName: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.gray900 },
  selectedMeta: { fontSize: FONTS.sizes.xs, color: COLORS.gray500, marginTop: 2 },

  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  qtyBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  qtyBtnText: { fontSize: 22, color: COLORS.white, fontWeight: '800', lineHeight: 26 },
  qtyInput: {
    flex: 1, borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm, fontSize: 24, fontWeight: '800', color: COLORS.gray900,
    backgroundColor: COLORS.gray50,
  },

  totalCard: {
    backgroundColor: COLORS.gray50, borderRadius: RADIUS.lg, padding: SPACING.md,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.gray200,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  totalLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },
  totalValue: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.gray900 },

  paymentRow: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  payChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.gray200,
    backgroundColor: COLORS.white,
  },
  payChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  payIcon: { fontSize: 14 },
  payText: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray600 },
  payTextActive: { color: COLORS.white },

  footer: {
    flexDirection: 'row', gap: SPACING.md, padding: SPACING.xl,
    borderTopWidth: 1, borderTopColor: COLORS.gray100,
  },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: COLORS.gray200, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center' },
  cancelText: { fontSize: FONTS.sizes.base, fontWeight: '600', color: COLORS.gray600 },
  saveBtn: { flex: 2, backgroundColor: COLORS.emerald, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center' },
  saveText: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.white },
});