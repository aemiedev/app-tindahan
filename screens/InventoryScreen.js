import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { Ionicons } from '@expo/vector-icons';
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, serverTimestamp, query, orderBy,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../AuthContext';
import { COLORS, SPACING } from '../theme';
import { Badge, MiniBar, PageTitle } from '../components/ui';
import { s, sk, ms } from './styles/Inventory';

// ── Constants ──────────────────────────────────────────────────────────────────
const CATEGORIES = [
  'All', 'Beverages', 'Snacks', 'Condiments',
  'Personal Care', 'Canned Goods', 'Rice & Grains', 'Others',
];
const CATEGORY_EMOJIS = {
  'Beverages':    '🥤',
  'Snacks':       '🍪',
  'Condiments':   '🫙',
  'Personal Care':'🧴',
  'Canned Goods': '🥫',
  'Rice & Grains':'🍚',
  'Others':       '📦',
};

const getStatus = (stock, low) => {
  if (stock <= 0)   return 'Out of Stock';
  if (stock <= low) return 'Low Stock';
  return 'In Stock';
};

// ── Storage helpers ────────────────────────────────────────────────────────────
const PRODUCTS_KEY = (uid) => `tindahero_products_${uid}`;
const PENDING_KEY  = (uid) => `tindahero_pending_${uid}`;

const saveLocal = async (uid, products) => {
  try { await AsyncStorage.setItem(PRODUCTS_KEY(uid), JSON.stringify(products)); } catch {}
};
const loadLocal = async (uid) => {
  try {
    const d = await AsyncStorage.getItem(PRODUCTS_KEY(uid));
    return d ? JSON.parse(d) : [];
  } catch { return []; }
};
const loadPending = async (uid) => {
  try {
    const d = await AsyncStorage.getItem(PENDING_KEY(uid));
    return d ? JSON.parse(d) : [];
  } catch { return []; }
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
    <View style={s.listHeader}><View style={sk.headerLine} /></View>
    {[1,2,3,4].map(i => (
      <View key={i}>
        <SkeletonRow />
        {i < 4 && <View style={s.sep} />}
      </View>
    ))}
  </View>
);

// ── Product Form Modal ─────────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: '', sku: '', price: '', cost: '',
  stock: '', low: '', category: 'Beverages', supplier: '',
};

function ProductFormModal({ visible, onClose, onSave, editItem }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (visible) {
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
      name: form.name.trim(), sku: form.sku.trim().toUpperCase(),
      price, cost, stock, low, category: form.category,
      supplier: form.supplier.trim(), status: getStatus(stock, low),
      emoji: CATEGORY_EMOJIS[form.category] || '📦',
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={ms.overlay}>
          <View style={ms.sheet}>
            <View style={ms.handle} />

            <View style={ms.header}>
              <View style={ms.headerLeft}>
                <Ionicons name={editItem ? 'create-outline' : 'add-circle-outline'} size={20} color={COLORS.primary} />
                <Text style={ms.title}>{editItem ? 'Edit Product' : 'New Product'}</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
                <Ionicons name="close" size={16} color={COLORS.gray600} />
              </TouchableOpacity>
            </View>

            <ScrollView style={ms.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={ms.field}>
                <Text style={ms.label}>Product Name <Text style={ms.req}>*</Text></Text>
                <TextInput style={ms.input} placeholder="e.g. Coca-Cola 1.5L"
                  placeholderTextColor={COLORS.gray400} value={form.name}
                  onChangeText={v => set('name', v)} autoCapitalize="words" />
              </View>
              <View style={ms.field}>
                <Text style={ms.label}>SKU Code</Text>
                <TextInput style={ms.input} placeholder="e.g. BEV-001 (optional)"
                  placeholderTextColor={COLORS.gray400} value={form.sku}
                  onChangeText={v => set('sku', v)} autoCapitalize="characters" />
              </View>
              <View style={ms.field}>
                <Text style={ms.label}>Supplier</Text>
                <TextInput style={ms.input} placeholder="e.g. Coca-Cola PH (optional)"
                  placeholderTextColor={COLORS.gray400} value={form.supplier}
                  onChangeText={v => set('supplier', v)} autoCapitalize="words" />
              </View>
              <View style={ms.row2}>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>Selling Price (₱) <Text style={ms.req}>*</Text></Text>
                  <TextInput style={ms.input} placeholder="0.00"
                    placeholderTextColor={COLORS.gray400} value={form.price}
                    onChangeText={v => set('price', v)} keyboardType="decimal-pad" />
                </View>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>Cost Price (₱)</Text>
                  <TextInput style={ms.input} placeholder="0.00"
                    placeholderTextColor={COLORS.gray400} value={form.cost}
                    onChangeText={v => set('cost', v)} keyboardType="decimal-pad" />
                </View>
              </View>
              <View style={ms.row2}>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>Stock Qty <Text style={ms.req}>*</Text></Text>
                  <TextInput style={ms.input} placeholder="0"
                    placeholderTextColor={COLORS.gray400} value={form.stock}
                    onChangeText={v => set('stock', v)} keyboardType="number-pad" />
                </View>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>Low Stock Alert</Text>
                  <TextInput style={ms.input} placeholder="5"
                    placeholderTextColor={COLORS.gray400} value={form.low}
                    onChangeText={v => set('low', v)} keyboardType="number-pad" />
                </View>
              </View>
              <View style={ms.field}>
                <Text style={ms.label}>Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={ms.catRow}>
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <TouchableOpacity key={c} onPress={() => set('category', c)}
                        style={[ms.catChip, form.category === c && ms.catChipActive]}>
                        <Text style={ms.catEmoji}>{CATEGORY_EMOJIS[c]}</Text>
                        <Text style={[ms.catChipText, form.category === c && ms.catChipTextActive]}>{c}</Text>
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
                  <Ionicons name={editItem ? 'checkmark-outline' : 'save-outline'} size={16} color={COLORS.white} />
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
  const barColor = item.stock <= 0 ? COLORS.rose
    : item.stock <= low ? COLORS.primary : COLORS.emerald;
  return (
    <View style={s.row}>
      <View style={s.rowEmoji}>
        <Text style={{ fontSize: 22 }}>{item.emoji || '📦'}</Text>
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
          <TouchableOpacity onPress={() => onEdit(item)} style={s.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="create-outline" size={18} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(item)} style={s.actionBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="trash-outline" size={18} color={COLORS.rose} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

// ── Main Screen ────────────────────────────────────────────────────────────────
export default function InventoryScreen() {
  const { user } = useAuth();
  const [products, setProducts]     = useState([]);
  const [firstLoad, setFirstLoad]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bgSyncing, setBgSyncing]   = useState(false);
  const [isOnline, setIsOnline]     = useState(true);
  const [search, setSearch]         = useState('');
  const [cat, setCat]               = useState('All');
  const [modal, setModal]           = useState(false);
  const [editItem, setEditItem]     = useState(null);

  const productsRef  = useRef(products);
  const isSyncingRef = useRef(false);
  const isOnlineRef  = useRef(true);

  useEffect(() => { productsRef.current = products; }, [products]);

  // ── Network listener ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    const unsubscribe = NetInfo.addEventListener(async state => {
      const connected = !!(state.isConnected && state.isInternetReachable !== false);
      if (connected) {
        setIsOnline(true);
        const wasOffline = !isOnlineRef.current;
        isOnlineRef.current = true;
        const pending = await loadPending(user.uid);
        if (wasOffline || pending.length > 0) silentCloudSync();
      } else {
        setIsOnline(false);
        isOnlineRef.current = false;
      }
    });
    return () => unsubscribe();
  }, [user]);

  // ── Initial load ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    initLoad();
  }, [user]);

  const initLoad = async () => {
    const local = await loadLocal(user.uid);
    setProducts(local);
    setFirstLoad(false);
    silentCloudSync();
  };

  // ── Silent cloud sync ──────────────────────────────────────────────────────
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
      setIsOnline(true);
      isOnlineRef.current = true;
      await flushPendingQueue();
    } catch {
      setIsOnline(false);
      isOnlineRef.current = false;
    } finally {
      setBgSyncing(false);
      isSyncingRef.current = false;
    }
  };

  // ── Flush pending queue ────────────────────────────────────────────────────
  const flushPendingQueue = async () => {
    const queue = await loadPending(user.uid);
    if (!queue.length) return;
    const failed = [];
    for (const op of queue) {
      try {
        if (op.type === 'add') {
          const ref = await withTimeout(
            addDoc(collection(db, 'users', user.uid, 'products'),
              { ...op.data, createdAt: serverTimestamp() }), 5000
          );
          const local   = await loadLocal(user.uid);
          const updated = local.map(p => p.id === op.tempId ? { ...p, id: ref.id, pendingSync: false } : p);
          setProducts(updated);
          await saveLocal(user.uid, updated);
        } else if (op.type === 'update') {
          await withTimeout(updateDoc(doc(db, 'users', user.uid, 'products', op.id), { ...op.data }), 5000);
          const local   = await loadLocal(user.uid);
          const updated = local.map(p => p.id === op.id ? { ...p, pendingSync: false } : p);
          setProducts(updated);
          await saveLocal(user.uid, updated);
        } else if (op.type === 'delete') {
          if (!op.id.startsWith('temp_'))
            await withTimeout(deleteDoc(doc(db, 'users', user.uid, 'products', op.id)), 5000);
        }
      } catch { failed.push(op); }
    }
    await savePending(user.uid, failed);
  };

  // ── Fire-and-forget Firestore helpers ──────────────────────────────────────
  const tryFirestoreAdd = async (tempId, data) => {
    try {
      const ref = await withTimeout(
        addDoc(collection(db, 'users', user.uid, 'products'), { ...data, createdAt: serverTimestamp() }), 5000
      );
      const local   = await loadLocal(user.uid);
      const updated = local.map(p => p.id === tempId ? { ...p, id: ref.id, pendingSync: false } : p);
      setProducts(updated);
      await saveLocal(user.uid, updated);
    } catch {
      const queue = await loadPending(user.uid);
      await savePending(user.uid, [...queue, { type: 'add', tempId, data }]);
      isOnlineRef.current = false;
      setIsOnline(false);
    }
  };

  const tryFirestoreUpdate = async (id, data) => {
    try {
      await withTimeout(updateDoc(doc(db, 'users', user.uid, 'products', id), { ...data }), 5000);
      const local   = await loadLocal(user.uid);
      const updated = local.map(p => p.id === id ? { ...p, pendingSync: false } : p);
      setProducts(updated);
      await saveLocal(user.uid, updated);
    } catch {
      const queue = await loadPending(user.uid);
      await savePending(user.uid, [...queue, { type: 'update', id, data }]);
      isOnlineRef.current = false;
      setIsOnline(false);
    }
  };

  const tryFirestoreDelete = async (id) => {
    try {
      if (!id.startsWith('temp_'))
        await withTimeout(deleteDoc(doc(db, 'users', user.uid, 'products', id)), 5000);
    } catch {
      const queue = await loadPending(user.uid);
      await savePending(user.uid, [...queue, { type: 'delete', id }]);
      isOnlineRef.current = false;
      setIsOnline(false);
    }
  };

  // ── CRUD handlers ──────────────────────────────────────────────────────────
  const handleAdd = useCallback((data) => {
    const tempId  = `temp_${Date.now()}`;
    const newItem = { id: tempId, ...data, createdAt: new Date().toISOString(), pendingSync: true };
    const updated = [newItem, ...productsRef.current];
    setProducts(updated);
    saveLocal(user.uid, updated);
    tryFirestoreAdd(tempId, data);
  }, [user]);

  const handleEdit = useCallback((data) => {
    const updated = productsRef.current.map(p =>
      p.id === editItem.id ? { ...p, ...data, updatedAt: new Date().toISOString(), pendingSync: true } : p
    );
    setProducts(updated);
    saveLocal(user.uid, updated);
    setEditItem(null);
    tryFirestoreUpdate(editItem.id, data);
  }, [editItem, user]);

  const handleDelete = useCallback((item) => {
    Alert.alert('Delete Product', `Remove "${item.name}" from inventory?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => {
          const updated = productsRef.current.filter(p => p.id !== item.id);
          setProducts(updated);
          saveLocal(user.uid, updated);
          tryFirestoreDelete(item.id);
        },
      },
    ]);
  }, [user]);

  const onRefresh   = useCallback(async () => { setRefreshing(true); await silentCloudSync(); setRefreshing(false); }, []);
  const openEdit    = useCallback((item) => { setEditItem(item); setModal(true); }, []);
  const closeModal  = useCallback(() => { setModal(false); setEditItem(null); }, []);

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

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={s.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            colors={[COLORS.primary]} tintColor={COLORS.primary} />
        }>

        <PageTitle title="Inventory" subtitle="Manage your tindahan's products" />

        {/* Banners */}
        {!isOnline ? (
          <View style={s.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={14} color="#92400E" />
            <Text style={s.offlineText}>
              Offline · {pendingCount > 0
                ? `${pendingCount} change${pendingCount > 1 ? 's' : ''} will sync when online`
                : 'Changes saved to device'}
            </Text>
          </View>
        ) : bgSyncing ? (
          <View style={s.syncBanner}>
            <ActivityIndicator color={COLORS.primary} size="small" />
            <Text style={s.syncText}>Syncing to cloud…</Text>
          </View>
        ) : pendingCount === 0 ? (
          <View style={s.onlineBanner}>
            <Ionicons name="cloud-done-outline" size={14} color={COLORS.emerald} />
            <Text style={s.onlineText}>All changes synced</Text>
          </View>
        ) : null}

        {/* Summary pills */}
        <View style={s.pills}>
          {[
            { label: 'In Stock',  count: counts.inStock,  bg: COLORS.emeraldLight, text: '#065F46' },
            { label: 'Low Stock', count: counts.lowStock, bg: COLORS.primaryLight, text: '#92400E' },
            { label: 'Out',       count: counts.outStock, bg: COLORS.roseLight,    text: '#9F1239' },
          ].map(p => (
            <View key={p.label} style={[s.pill, { backgroundColor: p.bg }]}>
              <Text style={[s.pillCount, { color: p.text }]}>{p.count}</Text>
              <Text style={[s.pillLabel, { color: p.text }]}>{p.label}</Text>
            </View>
          ))}
        </View>

        {/* Search */}
        <View style={s.searchBar}>
          <Ionicons name="search-outline" size={16} color={COLORS.gray400} style={{ marginRight: SPACING.sm }} />
          <TextInput style={s.searchInput} placeholder="Search products…"
            placeholderTextColor={COLORS.gray400} value={search} onChangeText={setSearch} />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color={COLORS.gray400} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll}>
          {CATEGORIES.map(c => (
            <TouchableOpacity key={c} onPress={() => setCat(c)}
              style={[s.catChip, cat === c && s.catChipActive]}>
              {c !== 'All' && <Text style={s.catChipEmoji}>{CATEGORY_EMOJIS[c]}</Text>}
              <Text style={[s.catText, cat === c && s.catTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Product list */}
        {firstLoad ? <SkeletonList /> : (
          <View style={s.listCard}>
            <View style={s.listHeader}>
              <Text style={s.listTitle}>
                {filtered.length} product{filtered.length !== 1 ? 's' : ''}
                {cat !== 'All' ? ` in ${cat}` : ''}
              </Text>
              <View style={s.listSubRow}>
                <Ionicons name="arrow-down-outline" size={11} color={COLORS.gray400} />
                <Text style={s.listSub}>Pull to sync</Text>
              </View>
            </View>
            {filtered.length === 0 ? (
              <View style={s.empty}>
                <Ionicons
                  name={products.length === 0 ? 'cube-outline' : 'search-outline'}
                  size={52} color={COLORS.gray300} style={{ marginBottom: SPACING.md }}
                />
                <Text style={s.emptyTitle}>
                  {products.length === 0 ? 'No products yet' : 'No results found'}
                </Text>
                <Text style={s.emptyText}>
                  {products.length === 0
                    ? 'Tap ＋ to add your first product!'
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

      {/* FAB */}
      <TouchableOpacity style={s.fab} onPress={() => setModal(true)} activeOpacity={0.85}>
        <Ionicons name="add" size={30} color={COLORS.white} />
      </TouchableOpacity>

      <ProductFormModal
        visible={modal}
        onClose={closeModal}
        onSave={editItem ? handleEdit : handleAdd}
        editItem={editItem}
      />
    </View>
  );
}