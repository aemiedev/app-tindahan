import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, FlatList, Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import {
  collection, addDoc, getDocs, serverTimestamp,
  query, orderBy, doc, updateDoc,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../AuthContext';
import { SPACING } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PageTitle } from '../components/ui';
import { s, ms } from './styles/sales.js';
import { G, C, GR } from './styles/theme.js';

// ── Storage helpers ────────────────────────────────────────────────────────────
const SALES_KEY    = (uid) => `tindahero_sales_${uid}`;
const PRODUCTS_KEY = (uid) => `tindahero_products_${uid}`;
const PENDING_KEY  = (uid) => `tindahero_sales_pending_${uid}`;

const saveLocal = async (key, data) => {
  try { await AsyncStorage.setItem(key, JSON.stringify(data)); } catch {}
};
const loadLocal = async (key) => {
  try { const d = await AsyncStorage.getItem(key); return d ? JSON.parse(d) : []; }
  catch { return []; }
};
const withTimeout = (promise, ms_ = 5000) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms_)),
  ]);

// ── Constants ──────────────────────────────────────────────────────────────────
const PAYMENT_METHODS = ['Cash', 'GCash', 'Maya', 'Credit'];

const PAYMENT_ICONS = {
  Cash:   'cash-outline',
  GCash:  'phone-portrait-outline',
  Maya:   'wallet-outline',
  Credit: 'card-outline',
};

const CATEGORY_ICONS = {
  'Beverages':    'cafe-outline',
  'Snacks':       'fast-food-outline',
  'Condiments':   'nutrition-outline',
  'Personal Care':'sparkles-outline',
  'Canned Goods': 'layers-outline',
  'Rice & Grains':'leaf-outline',
  'Others':       'cube-outline',
};

const getCategoryIcon = (item) =>
  item?.categoryIcon || CATEGORY_ICONS[item?.category] || 'cube-outline';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
const isToday = (iso) =>
  new Date(iso).toDateString() === new Date().toDateString();
const isThisWeek = (iso) =>
  (new Date() - new Date(iso)) / (1000 * 60 * 60 * 24) <= 7;

// ── Product Icon ───────────────────────────────────────────────────────────────
function ProductIcon({ item, size = 20, color }) {
  if (item?.supplierLogo) {
    return (
      <Image
        source={{ uri: item.supplierLogo }}
        style={{ width: size, height: size, borderRadius: 4 }}
        resizeMode="contain"
      />
    );
  }
  return (
    <Ionicons name={getCategoryIcon(item)} size={size} color={color || G.g3} />
  );
}

// ── Record Sale Modal ──────────────────────────────────────────────────────────
function RecordSaleModal({ visible, onClose, onSave, products }) {
  const [step, setStep]         = useState(1);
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

  const filteredProducts = useMemo(() =>
    products.filter(p =>
      p.stock > 0 && p.name.toLowerCase().includes(search.toLowerCase())
    ), [products, search]);

  const selectProduct = (p) => { setSelected(p); setStep(2); };

  const total  = selected ? (parseFloat(qty) || 0) * selected.price : 0;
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
      productId:    selected.id,
      productName:  selected.name,
      category:     selected.category,
      categoryIcon: selected.categoryIcon || getCategoryIcon(selected),
      supplierLogo: selected.supplierLogo || null,
      qty: q, price: selected.price, cost: selected.cost || 0,
      total, profit, payment, note: note.trim(),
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
                {step === 2 && (
                  <TouchableOpacity onPress={() => setStep(1)} style={ms.backBtn}>
                    <Ionicons name="arrow-back-outline" size={17} color={G.muted} />
                  </TouchableOpacity>
                )}
                <Text style={ms.title}>
                  {step === 1 ? 'Select Product' : 'Record Sale'}
                </Text>
              </View>
              <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
                <Ionicons name="close" size={17} color={G.muted} />
              </TouchableOpacity>
            </View>

            {/* ── Step 1 — pick product ── */}
            {step === 1 && (
              <View style={{ flex: 1 }}>
                <View style={ms.searchWrap}>
                  <Ionicons name="search-outline" size={16} color={G.muted} />
                  <TextInput
                    style={ms.searchInput}
                    placeholder="Search products with stock…"
                    placeholderTextColor={G.gray}
                    value={search}
                    onChangeText={setSearch}
                  />
                </View>

                {filteredProducts.length === 0 ? (
                  <View style={ms.emptyWrap}>
                    <View style={{
                      width: 64, height: 64, borderRadius: 20,
                      backgroundColor: G.g7,
                      alignItems: 'center', justifyContent: 'center',
                      borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.10)',
                    }}>
                      <Ionicons name="cube-outline" size={30} color={G.gray} />
                    </View>
                    <Text style={ms.emptyText}>
                      {products.filter(p => p.stock > 0).length === 0
                        ? 'No products in stock'
                        : 'No products match your search'}
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    data={filteredProducts}
                    keyExtractor={i => i.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={ms.productRow}
                        onPress={() => selectProduct(item)}
                        activeOpacity={0.7}>
                        <View style={ms.productEmoji}>
                          <ProductIcon item={item} size={20} />
                        </View>
                        <View style={ms.productInfo}>
                          <Text style={ms.productName} numberOfLines={1}>{item.name}</Text>
                          <Text style={ms.productMeta}>
                            {`${item.category} · ${item.stock} in stock`}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', gap: 4 }}>
                          <Text style={ms.productPrice}>{`₱${item.price}`}</Text>
                          <Ionicons name="chevron-forward" size={14} color={G.gray} />
                        </View>
                      </TouchableOpacity>
                    )}
                    ItemSeparatorComponent={() => <View style={ms.sep} />}
                  />
                )}
              </View>
            )}

            {/* ── Step 2 — qty, payment, confirm ── */}
            {step === 2 && selected && (
              <View style={{ flex: 1 }}>
                <ScrollView
                  style={{ flex: 1 }}
                  contentContainerStyle={ms.body}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}>

                  {/* Selected product gradient card */}
                  <View style={ms.selectedCard}>
                    <LinearGradient
                      colors={[C.g2, C.g3]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}>
                      <View style={ms.selectedCardInner}>
                        <View style={ms.selectedIconWrap}>
                          <ProductIcon item={selected} size={26} color="rgba(255,255,255,0.90)" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={ms.selectedName}>{selected.name}</Text>
                          <Text style={ms.selectedMeta}>
                            {`₱${selected.price} per unit · ${selected.stock} in stock`}
                          </Text>
                        </View>
                      </View>
                    </LinearGradient>
                  </View>

                  {/* Quantity */}
                  <View style={ms.field}>
                    <Text style={ms.label}>Quantity</Text>
                    <View style={ms.qtyRow}>
                      <TouchableOpacity
                        style={ms.qtyBtn}
                        onPress={() => setQty(q => String(Math.max(1, (parseInt(q) || 1) - 1)))}>
                        <Ionicons name="remove" size={20} color="#fff" />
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
                        <Ionicons name="add" size={20} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Total card */}
                  <View style={ms.totalCard}>
                    <LinearGradient
                      colors={['#0F2A35', '#1B3E4F']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}>
                      <View style={ms.totalCardInner}>
                        <View style={ms.totalRow}>
                          <Text style={ms.totalLabel}>Total</Text>
                          <Text style={ms.totalValue}>{`₱${total.toFixed(2)}`}</Text>
                        </View>
                        <View style={ms.totalDivider} />
                        <View style={ms.totalRow}>
                          <Text style={ms.totalLabel}>Profit</Text>
                          <Text style={ms.profitValue}>{`₱${profit.toFixed(2)}`}</Text>
                        </View>
                      </View>
                    </LinearGradient>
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
                          <Ionicons
                            name={PAYMENT_ICONS[m]}
                            size={15}
                            color={payment === m ? '#fff' : G.muted} />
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
                      placeholderTextColor={G.gray}
                      value={note}
                      onChangeText={setNote}
                      autoCapitalize="sentences"
                    />
                  </View>
                  <View style={{ height: 8 }} />
                </ScrollView>

                {/* Footer pinned at bottom */}
                <View style={ms.footer}>
                  <TouchableOpacity onPress={onClose} style={ms.cancelBtn}>
                    <Text style={ms.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleSave} style={ms.saveBtn}>
                    <View style={ms.saveBtnInner}>
                      <Ionicons name="checkmark-outline" size={16} color="#fff" />
                      <Text style={ms.saveText}>{`Confirm  ₱${total.toFixed(2)}`}</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Sale row ───────────────────────────────────────────────────────────────────
const SaleRow = React.memo(({ item }) => (
  <View style={s.saleRow}>
    <View style={s.saleEmoji}>
      <ProductIcon item={item} size={20} />
    </View>
    <View style={s.saleMain}>
      <Text style={s.saleName} numberOfLines={1}>{item.productName}</Text>
      <View style={s.saleMetaRow}>
        <Text style={s.saleMeta}>{`${item.qty} × ₱${item.price}`}</Text>
        <View style={s.salePayChip}>
          <Ionicons name={PAYMENT_ICONS[item.payment] || 'cash-outline'} size={11} color={G.g4} />
          <Text style={s.salePayText}>{item.payment}</Text>
        </View>
      </View>
      {item.note ? <Text style={s.saleNote}>{`"${item.note}"`}</Text> : null}
    </View>
    <View style={s.saleRight}>
      <Text style={s.saleTotal}>{`₱${item.total?.toFixed(2)}`}</Text>
      <Text style={s.saleTime}>{formatTime(item.createdAt)}</Text>
      {item.pendingSync && (
        <Ionicons name="time-outline" size={11} color="#92400E" />
      )}
    </View>
  </View>
));



// ── Main screen ────────────────────────────────────────────────────────────────
export default function SalesScreen() {
  const { user } = useAuth();
  const [sales, setSales]           = useState([]);
  const [products, setProducts]     = useState([]);
  const [firstLoad, setFirstLoad]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bgSyncing, setBgSyncing]   = useState(false);
  const [isOnline, setIsOnline]     = useState(true);
  const [modal, setModal]           = useState(false);
  const [filter, setFilter]         = useState('Today');

  const salesRef     = useRef(sales);
  const isSyncingRef = useRef(false);
  const isOnlineRef  = useRef(true);

  useEffect(() => { salesRef.current = sales; }, [sales]);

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

  useEffect(() => { if (!user) return; initLoad(); }, [user]);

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

  const silentCloudSync = async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    setBgSyncing(true);
    try {
      const q        = query(collection(db, 'users', user.uid, 'sales'), orderBy('createdAt', 'desc'));
      const snapshot = await withTimeout(getDocs(q), 5000);
      const remote   = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      const current  = salesRef.current;
      const pending  = current.filter(s => s.pendingSync);
      const merged   = [...pending, ...remote.filter(r => !pending.find(p => p.id === r.id))];
      setSales(merged);
      await saveLocal(SALES_KEY(user.uid), merged);
      setIsOnline(true);
      isOnlineRef.current = true;
      await flushPendingQueue();
      const pSnap   = await withTimeout(getDocs(collection(db, 'users', user.uid, 'products')), 5000);
      const remoteP = pSnap.docs.map(d => ({ id: d.id, ...d.data() }));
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

  const flushPendingQueue = async () => {
    const queue = await loadLocal(PENDING_KEY(user.uid));
    if (!queue.length) return;
    const failed = [];
    for (const op of queue) {
      try {
        if (op.type === 'add') {
          const ref = await withTimeout(
            addDoc(collection(db, 'users', user.uid, 'sales'),
              { ...op.data, createdAt: serverTimestamp() }), 5000);
          if (!op.productId.startsWith('temp_'))
            await withTimeout(
              updateDoc(doc(db, 'users', user.uid, 'products', op.productId), { stock: op.newStock }), 5000);
          const local   = await loadLocal(SALES_KEY(user.uid));
          const updated = local.map(s => s.id === op.tempId ? { ...s, id: ref.id, pendingSync: false } : s);
          setSales(updated);
          await saveLocal(SALES_KEY(user.uid), updated);
        }
      } catch { failed.push(op); }
    }
    await saveLocal(PENDING_KEY(user.uid), failed);
  };

  const handleSale = useCallback(async (data) => {
    const tempId   = `temp_${Date.now()}`;
    const now      = new Date().toISOString();
    const newSale  = { id: tempId, ...data, createdAt: now, pendingSync: true };
    const newStock = (products.find(p => p.id === data.productId)?.stock || 0) - data.qty;

    const updatedSales = [newSale, ...salesRef.current];
    setSales(updatedSales);
    await saveLocal(SALES_KEY(user.uid), updatedSales);

    const updatedProducts = products.map(p =>
      p.id === data.productId
        ? {
            ...p, stock: newStock,
            status: newStock <= 0 ? 'Out of Stock' : newStock <= (p.low || 5) ? 'Low Stock' : 'In Stock',
          }
        : p
    );
    setProducts(updatedProducts);
    await saveLocal(PRODUCTS_KEY(user.uid), updatedProducts);

    try {
      const ref = await withTimeout(
        addDoc(collection(db, 'users', user.uid, 'sales'), { ...data, createdAt: serverTimestamp() }), 5000);
      await withTimeout(
        updateDoc(doc(db, 'users', user.uid, 'products', data.productId), { stock: newStock }), 5000);
      const latest = await loadLocal(SALES_KEY(user.uid));
      const synced = latest.map(s => s.id === tempId ? { ...s, id: ref.id, pendingSync: false } : s);
      setSales(synced);
      await saveLocal(SALES_KEY(user.uid), synced);
      setIsOnline(true);
    } catch {
      setIsOnline(false);
      isOnlineRef.current = false;
      const queue = await loadLocal(PENDING_KEY(user.uid));
      await saveLocal(PENDING_KEY(user.uid), [
        ...queue, { type: 'add', tempId, data, productId: data.productId, newStock },
      ]);
    }
  }, [products, user]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await silentCloudSync();
    setRefreshing(false);
  }, []);

  const filtered = useMemo(() => {
    switch (filter) {
      case 'Today': return sales.filter(s => isToday(s.createdAt));
      case 'Week':  return sales.filter(s => isThisWeek(s.createdAt));
      default:      return sales;
    }
  }, [sales, filter]);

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

  if (firstLoad) {
    return (
      <View style={s.loadingWrap}>
        <ActivityIndicator color={G.g3} size="large" />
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
            colors={[G.g3]} tintColor={G.g3} />
        }>

        <PageTitle title="Sales" subtitle="Record and track your transactions" />

        {/* ── Banners ── */}
        {!isOnline ? (
          <View style={s.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={15} color="#92400E" />
            <Text style={s.offlineText}>
              {'Offline · '}
              {pendingCount > 0
                ? `${pendingCount} sale${pendingCount > 1 ? 's' : ''} will sync when online`
                : 'Changes saved to device'}
            </Text>
          </View>
        ) : bgSyncing ? (
          <View style={s.syncRow}>
            <ActivityIndicator color={G.g3} size="small" />
            <Text style={s.syncText}>Syncing…</Text>
          </View>
        ) : (
          <View style={s.syncRow}>
            <Ionicons name="cloud-done-outline" size={14} color={G.g3} />
            <Text style={s.onlineText}>All synced</Text>
          </View>
        )}

        {/* ── Filter tabs ── */}
        <View style={s.filterTabs}>
          {['Today', 'Week', 'All'].map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[s.filterTab, filter === f && s.filterTabActive]}>
              <Text style={[s.filterText, filter === f && s.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Sales list ── */}
        <View style={s.listCard}>
          <View style={s.listHeader}>
            <View style={s.listHeaderLeft}>
              <View style={s.listHeaderDot} />
              <Text style={s.listTitle}>
                {`${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}`}
              </Text>
            </View>
            <Text style={s.listRevenue}>
              {`₱${filtered.reduce((sum, s) => sum + (s.total || 0), 0).toFixed(2)}`}
            </Text>
          </View>

          {filtered.length === 0 ? (
            <View style={s.empty}>
              <View style={s.emptyIconWrap}>
                <Ionicons name="cart-outline" size={34} color={G.gray} />
              </View>
              <Text style={s.emptyTitle}>
                {filter === 'Today'
                  ? 'No sales today'
                  : filter === 'Week'
                  ? 'No sales this week'
                  : 'No sales yet'}
              </Text>
              <Text style={s.emptyText}>Tap + to record your first sale!</Text>
            </View>
          ) : filter === 'All' && grouped ? (
            grouped.map(([date, items]) => (
              <View key={date}>
                <View style={s.dateHeader}>
                  <Text style={s.dateText}>{date}</Text>
                  <Text style={s.dateSub}>
                    {`₱${items.reduce((sum, i) => sum + (i.total || 0), 0).toFixed(2)}`}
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

      {/* ── FAB ── */}
      <TouchableOpacity style={s.fab} onPress={() => setModal(true)} activeOpacity={0.85}>
        <Ionicons name="add" size={30} color="#fff" />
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