import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, serverTimestamp, query, orderBy,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { useAuth } from '../AuthContext';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';
import { PageTitle, Badge } from '../components/ui';

// ── Storage helpers ────────────────────────────────────────────────────────────
const SUPPLIERS_KEY = (uid) => `tindahero_suppliers_${uid}`;
const PENDING_KEY   = (uid) => `tindahero_suppliers_pending_${uid}`;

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

// ── Constants ──────────────────────────────────────────────────────────────────
const CATEGORIES = [
  'All', 'Beverages', 'Snacks', 'Condiments',
  'Personal Care', 'Canned Goods', 'Rice & Grains', 'Others',
];
const STATUS_OPTIONS = ['Active', 'Inactive'];
const STATUS_COLORS  = {
  Active:   { bg: COLORS.emeraldLight, text: '#065F46' },
  Inactive: { bg: COLORS.roseLight,    text: '#9F1239' },
};

// ── Supplier Form Modal ────────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: '', contact: '', email: '', address: '',
  products: '', category: 'Beverages', status: 'Active', notes: '',
};

function SupplierFormModal({ visible, onClose, onSave, editItem }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (visible) {
      setForm(editItem ? {
        name:     editItem.name     || '',
        contact:  editItem.contact  || '',
        email:    editItem.email    || '',
        address:  editItem.address  || '',
        products: editItem.products || '',
        category: editItem.category || 'Beverages',
        status:   editItem.status   || 'Active',
        notes:    editItem.notes    || '',
      } : EMPTY_FORM);
    }
  }, [visible, editItem]);

  const set = useCallback((key, val) => setForm(f => ({ ...f, [key]: val })), []);

  const handleSave = () => {
    if (!form.name.trim())    { Alert.alert('Required', 'Supplier name is required.'); return; }
    if (!form.contact.trim()) { Alert.alert('Required', 'Contact number is required.'); return; }

    onClose();
    onSave({
      name:     form.name.trim(),
      contact:  form.contact.trim(),
      email:    form.email.trim(),
      address:  form.address.trim(),
      products: form.products.trim(),
      category: form.category,
      status:   form.status,
      notes:    form.notes.trim(),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={ms.overlay}>
          <View style={ms.sheet}>
            <View style={ms.handle} />
            <View style={ms.header}>
              <Text style={ms.title}>{editItem ? '✏️  Edit Supplier' : '➕  Add Supplier'}</Text>
              <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
                <Text style={ms.closeX}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={ms.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

              {/* Name */}
              <View style={ms.field}>
                <Text style={ms.label}>Supplier / Company Name <Text style={ms.req}>*</Text></Text>
                <TextInput style={ms.input} placeholder="e.g. Coca-Cola Distributors PH"
                  placeholderTextColor={COLORS.gray400} value={form.name}
                  onChangeText={v => set('name', v)} autoCapitalize="words" />
              </View>

              {/* Contact */}
              <View style={ms.field}>
                <Text style={ms.label}>Contact Number <Text style={ms.req}>*</Text></Text>
                <TextInput style={ms.input} placeholder="e.g. 09171234567"
                  placeholderTextColor={COLORS.gray400} value={form.contact}
                  onChangeText={v => set('contact', v)} keyboardType="phone-pad" />
              </View>

              {/* Email */}
              <View style={ms.field}>
                <Text style={ms.label}>Email Address</Text>
                <TextInput style={ms.input} placeholder="e.g. supplier@email.com (optional)"
                  placeholderTextColor={COLORS.gray400} value={form.email}
                  onChangeText={v => set('email', v)} keyboardType="email-address"
                  autoCapitalize="none" />
              </View>

              {/* Address */}
              <View style={ms.field}>
                <Text style={ms.label}>Address</Text>
                <TextInput style={[ms.input, ms.inputMulti]}
                  placeholder="e.g. Brgy. San Antonio, Catbalogan City (optional)"
                  placeholderTextColor={COLORS.gray400} value={form.address}
                  onChangeText={v => set('address', v)} autoCapitalize="words"
                  multiline numberOfLines={2} />
              </View>

              {/* Products supplied */}
              <View style={ms.field}>
                <Text style={ms.label}>Products Supplied</Text>
                <TextInput style={ms.input} placeholder="e.g. Coke, Sprite, Royal (optional)"
                  placeholderTextColor={COLORS.gray400} value={form.products}
                  onChangeText={v => set('products', v)} autoCapitalize="words" />
              </View>

              {/* Category */}
              <View style={ms.field}>
                <Text style={ms.label}>Main Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={ms.chipRow}>
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <TouchableOpacity key={c} onPress={() => set('category', c)}
                        style={[ms.chip, form.category === c && ms.chipActive]}>
                        <Text style={[ms.chipText, form.category === c && ms.chipTextActive]}>{c}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Status */}
              <View style={ms.field}>
                <Text style={ms.label}>Status</Text>
                <View style={ms.chipRow}>
                  {STATUS_OPTIONS.map(st => (
                    <TouchableOpacity key={st} onPress={() => set('status', st)}
                      style={[ms.chip, form.status === st && ms.chipActive]}>
                      <Text style={[ms.chipText, form.status === st && ms.chipTextActive]}>{st}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Notes */}
              <View style={ms.field}>
                <Text style={ms.label}>Notes</Text>
                <TextInput style={[ms.input, ms.inputMulti]}
                  placeholder="e.g. Delivers every Monday, minimum order ₱500 (optional)"
                  placeholderTextColor={COLORS.gray400} value={form.notes}
                  onChangeText={v => set('notes', v)} autoCapitalize="sentences"
                  multiline numberOfLines={3} />
              </View>

              <View style={{ height: 24 }} />
            </ScrollView>

            <View style={ms.footer}>
              <TouchableOpacity onPress={onClose} style={ms.cancelBtn}>
                <Text style={ms.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} style={ms.saveBtn}>
                <Text style={ms.saveText}>{editItem ? 'Update' : 'Add Supplier'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ── Supplier Detail Modal ──────────────────────────────────────────────────────
function SupplierDetailModal({ visible, onClose, supplier, onEdit, onDelete }) {
  if (!supplier) return null;

  const callSupplier = () => {
    if (!supplier.contact) return;
    Linking.openURL(`tel:${supplier.contact}`);
  };

  const textSupplier = () => {
    if (!supplier.contact) return;
    Linking.openURL(`sms:${supplier.contact}`);
  };

  const emailSupplier = () => {
    if (!supplier.email) return;
    Linking.openURL(`mailto:${supplier.email}`);
  };

  const statusColor = STATUS_COLORS[supplier.status] || STATUS_COLORS.Active;

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <View style={dt.overlay}>
        <View style={dt.sheet}>
          <View style={dt.handle} />

          {/* Header */}
          <View style={dt.header}>
            <TouchableOpacity onPress={onClose} style={dt.closeBtn}>
              <Text style={dt.closeX}>✕</Text>
            </TouchableOpacity>
            <View style={dt.actions}>
              <TouchableOpacity onPress={onEdit} style={dt.editBtn}>
                <Text style={dt.editText}>✏️  Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onDelete} style={dt.deleteBtn}>
                <Text style={dt.deleteText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={dt.body}>
            {/* Avatar + name */}
            <View style={dt.avatarRow}>
              <View style={dt.avatar}>
                <Text style={dt.avatarText}>
                  {supplier.name?.[0]?.toUpperCase() || '?'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={dt.name}>{supplier.name}</Text>
                <View style={[dt.statusBadge, { backgroundColor: statusColor.bg }]}>
                  <Text style={[dt.statusText, { color: statusColor.text }]}>
                    {supplier.status}
                  </Text>
                </View>
              </View>
            </View>

            {/* Quick contact buttons */}
            <View style={dt.contactBtns}>
              <TouchableOpacity style={dt.contactBtn} onPress={callSupplier}>
                <Text style={dt.contactIcon}>📞</Text>
                <Text style={dt.contactLabel}>Call</Text>
              </TouchableOpacity>
              <TouchableOpacity style={dt.contactBtn} onPress={textSupplier}>
                <Text style={dt.contactIcon}>💬</Text>
                <Text style={dt.contactLabel}>Text</Text>
              </TouchableOpacity>
              {supplier.email ? (
                <TouchableOpacity style={dt.contactBtn} onPress={emailSupplier}>
                  <Text style={dt.contactIcon}>📧</Text>
                  <Text style={dt.contactLabel}>Email</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Details */}
            {[
              ['📱 Contact',  supplier.contact],
              ['📧 Email',    supplier.email],
              ['📍 Address',  supplier.address],
              ['📦 Products', supplier.products],
              ['🏷️ Category', supplier.category],
            ].filter(([, v]) => v).map(([label, value]) => (
              <View key={label} style={dt.row}>
                <Text style={dt.rowLabel}>{label}</Text>
                <Text style={dt.rowValue}>{value}</Text>
              </View>
            ))}

            {supplier.notes ? (
              <View style={dt.notesCard}>
                <Text style={dt.notesLabel}>📝 Notes</Text>
                <Text style={dt.notesText}>{supplier.notes}</Text>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ── Supplier Card ──────────────────────────────────────────────────────────────
const SupplierCard = React.memo(({ item, onPress }) => {
  const statusColor = STATUS_COLORS[item.status] || STATUS_COLORS.Active;
  return (
    <TouchableOpacity style={s.card} onPress={() => onPress(item)} activeOpacity={0.75}>
      <View style={s.cardLeft}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{item.name?.[0]?.toUpperCase() || '?'}</Text>
        </View>
        <View style={s.cardInfo}>
          <Text style={s.cardName} numberOfLines={1}>{item.name}</Text>
          <Text style={s.cardContact} numberOfLines={1}>📱 {item.contact}</Text>
          {item.products ? (
            <Text style={s.cardProducts} numberOfLines={1}>📦 {item.products}</Text>
          ) : null}
        </View>
      </View>
      <View style={s.cardRight}>
        <View style={[s.statusBadge, { backgroundColor: statusColor.bg }]}>
          <Text style={[s.statusText, { color: statusColor.text }]}>{item.status}</Text>
        </View>
        <Text style={s.cardCategory}>{item.category}</Text>
        {item.pendingSync && <Text style={s.pendingText}>⏳</Text>}
      </View>
    </TouchableOpacity>
  );
});

// ── Skeleton ───────────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <View style={[s.card, { opacity: 0.5 }]}>
    <View style={s.cardLeft}>
      <View style={[s.avatar, { backgroundColor: COLORS.gray200 }]} />
      <View style={s.cardInfo}>
        <View style={{ height: 14, width: 140, backgroundColor: COLORS.gray200, borderRadius: 4, marginBottom: 6 }} />
        <View style={{ height: 11, width: 100, backgroundColor: COLORS.gray100, borderRadius: 4 }} />
      </View>
    </View>
  </View>
);

// ── Main Screen ────────────────────────────────────────────────────────────────
export default function SuppliersScreen() {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [firstLoad, setFirstLoad] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bgSyncing, setBgSyncing] = useState(false);
  const [isOnline, setIsOnline]   = useState(true);
  const [search, setSearch]       = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modal, setModal]         = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [detailItem, setDetailItem] = useState(null);

  const suppliersRef = useRef(suppliers);
  const isSyncingRef = useRef(false);
  const isOnlineRef  = useRef(true);

  useEffect(() => { suppliersRef.current = suppliers; }, [suppliers]);

  // ── Network listener ─────────────────────────────────────────────────────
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

  // ── Init ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    initLoad();
  }, [user]);

  const initLoad = async () => {
    const local = await loadLocal(SUPPLIERS_KEY(user.uid));
    setSuppliers(local);
    setFirstLoad(false);
    silentCloudSync();
  };

  // ── Silent cloud sync ─────────────────────────────────────────────────────
  const silentCloudSync = async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    setBgSyncing(true);
    try {
      const q        = query(collection(db, 'users', user.uid, 'suppliers'), orderBy('createdAt', 'desc'));
      const snapshot = await withTimeout(getDocs(q), 5000);
      const remote   = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      const current = suppliersRef.current;
      const pending = current.filter(s => s.pendingSync);
      const merged  = [...pending, ...remote.filter(r => !pending.find(p => p.id === r.id))];

      setSuppliers(merged);
      await saveLocal(SUPPLIERS_KEY(user.uid), merged);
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

  // ── Flush pending queue ───────────────────────────────────────────────────
  const flushPendingQueue = async () => {
    const queue = await loadLocal(PENDING_KEY(user.uid));
    if (!queue.length) return;
    const failed = [];
    for (const op of queue) {
      try {
        if (op.type === 'add') {
          const ref = await withTimeout(
            addDoc(collection(db, 'users', user.uid, 'suppliers'),
              { ...op.data, createdAt: serverTimestamp() }), 5000
          );
          const local   = await loadLocal(SUPPLIERS_KEY(user.uid));
          const updated = local.map(s =>
            s.id === op.tempId ? { ...s, id: ref.id, pendingSync: false } : s
          );
          setSuppliers(updated);
          await saveLocal(SUPPLIERS_KEY(user.uid), updated);
        } else if (op.type === 'update') {
          await withTimeout(
            updateDoc(doc(db, 'users', user.uid, 'suppliers', op.id), op.data), 5000
          );
          const local   = await loadLocal(SUPPLIERS_KEY(user.uid));
          const updated = local.map(s =>
            s.id === op.id ? { ...s, pendingSync: false } : s
          );
          setSuppliers(updated);
          await saveLocal(SUPPLIERS_KEY(user.uid), updated);
        } else if (op.type === 'delete') {
          if (!op.id.startsWith('temp_')) {
            await withTimeout(
              deleteDoc(doc(db, 'users', user.uid, 'suppliers', op.id)), 5000
            );
          }
        }
      } catch { failed.push(op); }
    }
    await saveLocal(PENDING_KEY(user.uid), failed);
  };

  // ── Fire-and-forget Firestore helpers ─────────────────────────────────────
  const tryAdd = async (tempId, data) => {
    try {
      const ref = await withTimeout(
        addDoc(collection(db, 'users', user.uid, 'suppliers'),
          { ...data, createdAt: serverTimestamp() }), 5000
      );
      const local   = await loadLocal(SUPPLIERS_KEY(user.uid));
      const updated = local.map(s =>
        s.id === tempId ? { ...s, id: ref.id, pendingSync: false } : s
      );
      setSuppliers(updated);
      await saveLocal(SUPPLIERS_KEY(user.uid), updated);
    } catch {
      setIsOnline(false);
      isOnlineRef.current = false;
      const queue = await loadLocal(PENDING_KEY(user.uid));
      await saveLocal(PENDING_KEY(user.uid), [...queue, { type: 'add', tempId, data }]);
    }
  };

  const tryUpdate = async (id, data) => {
    try {
      await withTimeout(
        updateDoc(doc(db, 'users', user.uid, 'suppliers', id), data), 5000
      );
      const local   = await loadLocal(SUPPLIERS_KEY(user.uid));
      const updated = local.map(s => s.id === id ? { ...s, pendingSync: false } : s);
      setSuppliers(updated);
      await saveLocal(SUPPLIERS_KEY(user.uid), updated);
    } catch {
      setIsOnline(false);
      isOnlineRef.current = false;
      const queue = await loadLocal(PENDING_KEY(user.uid));
      await saveLocal(PENDING_KEY(user.uid), [...queue, { type: 'update', id, data }]);
    }
  };

  const tryDelete = async (id) => {
    try {
      if (!id.startsWith('temp_')) {
        await withTimeout(
          deleteDoc(doc(db, 'users', user.uid, 'suppliers', id)), 5000
        );
      }
    } catch {
      setIsOnline(false);
      isOnlineRef.current = false;
      const queue = await loadLocal(PENDING_KEY(user.uid));
      await saveLocal(PENDING_KEY(user.uid), [...queue, { type: 'delete', id }]);
    }
  };

  // ── CRUD handlers ─────────────────────────────────────────────────────────
  const handleAdd = useCallback((data) => {
    const tempId  = `temp_${Date.now()}`;
    const newItem = { id: tempId, ...data, createdAt: new Date().toISOString(), pendingSync: true };
    const updated = [newItem, ...suppliersRef.current];
    setSuppliers(updated);
    saveLocal(SUPPLIERS_KEY(user.uid), updated);
    tryAdd(tempId, data);
  }, [user]);

  const handleEdit = useCallback((data) => {
    const updated = suppliersRef.current.map(s =>
      s.id === editItem.id
        ? { ...s, ...data, updatedAt: new Date().toISOString(), pendingSync: true }
        : s
    );
    setSuppliers(updated);
    saveLocal(SUPPLIERS_KEY(user.uid), updated);
    setDetailItem(prev => prev ? { ...prev, ...data } : null);
    setEditItem(null);
    tryUpdate(editItem.id, data);
  }, [editItem, user]);

  const handleDelete = useCallback((item) => {
    Alert.alert(
      'Delete Supplier',
      `Remove "${item.name}" from your suppliers?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: () => {
            const updated = suppliersRef.current.filter(s => s.id !== item.id);
            setSuppliers(updated);
            saveLocal(SUPPLIERS_KEY(user.uid), updated);
            setDetailItem(null);
            tryDelete(item.id);
          },
        },
      ]
    );
  }, [user]);

  const openEdit = useCallback((item) => {
    setDetailItem(null);
    setEditItem(item);
    setModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setModal(false);
    setEditItem(null);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await silentCloudSync();
    setRefreshing(false);
  }, []);

  // ── Filter ────────────────────────────────────────────────────────────────
  const filtered = useMemo(() =>
    suppliers.filter(s =>
      (catFilter === 'All' || s.category === catFilter) &&
      (s.name?.toLowerCase().includes(search.toLowerCase()) ||
       s.contact?.includes(search) ||
       s.products?.toLowerCase().includes(search.toLowerCase()))
    ), [suppliers, catFilter, search]);

  const activeCount   = useMemo(() => suppliers.filter(s => s.status === 'Active').length,   [suppliers]);
  const inactiveCount = useMemo(() => suppliers.filter(s => s.status === 'Inactive').length, [suppliers]);
  const pendingCount  = useMemo(() => suppliers.filter(s => s.pendingSync).length,            [suppliers]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={s.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            colors={[COLORS.primary]} tintColor={COLORS.primary} />
        }>

        <PageTitle title="Suppliers" subtitle="Manage your product suppliers" />

        {/* Status banners */}
        {!isOnline ? (
          <View style={s.offlineBanner}>
            <Text style={s.offlineText}>
              📵  Offline · {pendingCount > 0
                ? `${pendingCount} change${pendingCount > 1 ? 's' : ''} will sync when online`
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

        {/* Summary pills */}
        <View style={s.pills}>
          <View style={[s.pill, { backgroundColor: COLORS.emeraldLight }]}>
            <Text style={[s.pillCount, { color: '#065F46' }]}>{activeCount}</Text>
            <Text style={[s.pillLabel, { color: '#065F46' }]}>Active</Text>
          </View>
          <View style={[s.pill, { backgroundColor: COLORS.roseLight }]}>
            <Text style={[s.pillCount, { color: '#9F1239' }]}>{inactiveCount}</Text>
            <Text style={[s.pillLabel, { color: '#9F1239' }]}>Inactive</Text>
          </View>
          <View style={[s.pill, { backgroundColor: COLORS.primaryLight }]}>
            <Text style={[s.pillCount, { color: '#92400E' }]}>{suppliers.length}</Text>
            <Text style={[s.pillLabel, { color: '#92400E' }]}>Total</Text>
          </View>
        </View>

        {/* Search */}
        <View style={s.searchBar}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput style={s.searchInput} placeholder="Search name, contact, products…"
            placeholderTextColor={COLORS.gray400} value={search} onChangeText={setSearch} />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Text style={s.searchClear}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Category filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll}>
          {CATEGORIES.map(c => (
            <TouchableOpacity key={c} onPress={() => setCatFilter(c)}
              style={[s.catChip, catFilter === c && s.catChipActive]}>
              <Text style={[s.catText, catFilter === c && s.catTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Supplier cards */}
        {firstLoad ? (
          <View style={s.listWrap}>
            {[1,2,3].map(i => <SkeletonCard key={i} />)}
          </View>
        ) : filtered.length === 0 ? (
          <View style={s.empty}>
            <Text style={s.emptyEmoji}>{suppliers.length === 0 ? '🚚' : '🔍'}</Text>
            <Text style={s.emptyTitle}>
              {suppliers.length === 0 ? 'No suppliers yet' : 'No suppliers found'}
            </Text>
            <Text style={s.emptyText}>
              {suppliers.length === 0
                ? 'Tap ＋ to add your first supplier!'
                : 'Try a different search or category.'}
            </Text>
          </View>
        ) : (
          <View style={s.listWrap}>
            <View style={s.listHeader}>
              <Text style={s.listTitle}>{filtered.length} supplier{filtered.length !== 1 ? 's' : ''}</Text>
              <Text style={s.listSub}>↓ Pull to sync</Text>
            </View>
            {filtered.map(item => (
              <SupplierCard key={item.id} item={item} onPress={setDetailItem} />
            ))}
          </View>
        )}

      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={s.fab} onPress={() => setModal(true)} activeOpacity={0.85}>
        <Text style={s.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Add / Edit modal */}
      <SupplierFormModal
        visible={modal}
        onClose={closeModal}
        onSave={editItem ? handleEdit : handleAdd}
        editItem={editItem}
      />

      {/* Detail modal */}
      <SupplierDetailModal
        visible={!!detailItem}
        supplier={detailItem}
        onClose={() => setDetailItem(null)}
        onEdit={() => openEdit(detailItem)}
        onDelete={() => handleDelete(detailItem)}
      />
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray50 },
  content: { padding: SPACING.lg, paddingBottom: 120 },

  offlineBanner: {
    backgroundColor: '#FEF3C7', borderRadius: RADIUS.md, padding: SPACING.sm,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: '#FCD34D',
  },
  offlineText: { fontSize: FONTS.sizes.xs, fontWeight: '600', color: '#92400E', textAlign: 'center' },
  syncRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 },
  syncText: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  onlineText: { fontSize: FONTS.sizes.xs, color: COLORS.emerald, fontWeight: '600' },

  pills: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  pill: { flex: 1, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center' },
  pillCount: { fontSize: FONTS.sizes.xl, fontWeight: '800' },
  pillLabel: { fontSize: FONTS.sizes.xs, fontWeight: '600', marginTop: 1 },

  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.gray200, marginBottom: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, elevation: 1,
  },
  searchIcon: { fontSize: 14, marginRight: SPACING.sm },
  searchInput: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.gray800 },
  searchClear: { fontSize: FONTS.sizes.sm, color: COLORS.gray400 },

  catScroll: { marginBottom: SPACING.lg },
  catChip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, backgroundColor: COLORS.white,
    borderWidth: 1, borderColor: COLORS.gray200, marginRight: SPACING.sm,
  },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catText: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray600 },
  catTextActive: { color: COLORS.white },

  listWrap: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 2,
  },
  listHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray100,
  },
  listTitle: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray700 },
  listSub: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },

  card: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.gray50,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: SPACING.md },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.white },
  cardInfo: { flex: 1 },
  cardName: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray800, marginBottom: 3 },
  cardContact: { fontSize: FONTS.sizes.xs, color: COLORS.gray500, marginBottom: 2 },
  cardProducts: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  cardRight: { alignItems: 'flex-end', gap: 4, marginLeft: SPACING.sm },
  statusBadge: { paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: RADIUS.full },
  statusText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  cardCategory: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  pendingText: { fontSize: 10, color: '#92400E' },

  empty: { paddingVertical: 60, alignItems: 'center', paddingHorizontal: SPACING.xl },
  emptyEmoji: { fontSize: 52, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.gray700, marginBottom: 4 },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.gray400, textAlign: 'center' },

  fab: {
    position: 'absolute', bottom: 90, right: SPACING.lg,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  },
  fabIcon: { fontSize: 28, color: COLORS.white, lineHeight: 32 },
});

// ── Detail modal styles ────────────────────────────────────────────────────────
const dt = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  handle: { width: 40, height: 4, backgroundColor: COLORS.gray200, borderRadius: 2, alignSelf: 'center', marginTop: 10 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md,
  },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.gray100, alignItems: 'center', justifyContent: 'center' },
  closeX: { fontSize: FONTS.sizes.sm, color: COLORS.gray600 },
  actions: { flexDirection: 'row', gap: SPACING.sm },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md },
  editText: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: '#92400E' },
  deleteBtn: { width: 36, height: 36, borderRadius: RADIUS.md, backgroundColor: COLORS.roseLight, alignItems: 'center', justifyContent: 'center' },
  deleteText: { fontSize: 16 },
  body: { padding: SPACING.xl, paddingBottom: 40 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg, marginBottom: SPACING.xl },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 28, fontWeight: '800', color: COLORS.white },
  name: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.gray900, marginBottom: 6 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.full },
  statusText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  contactBtns: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.xl },
  contactBtn: {
    flex: 1, alignItems: 'center', paddingVertical: SPACING.md,
    backgroundColor: COLORS.gray50, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.gray200,
  },
  contactIcon: { fontSize: 22, marginBottom: 4 },
  contactLabel: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.gray700 },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray100,
  },
  rowLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500, flex: 1 },
  rowValue: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray800, flex: 2, textAlign: 'right' },
  notesCard: {
    backgroundColor: COLORS.gray50, borderRadius: RADIUS.lg, padding: SPACING.md,
    marginTop: SPACING.lg, borderWidth: 1, borderColor: COLORS.gray200,
  },
  notesLabel: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray700, marginBottom: 6 },
  notesText: { fontSize: FONTS.sizes.sm, color: COLORS.gray600, lineHeight: 20 },
});

// ── Form modal styles ──────────────────────────────────────────────────────────
const ms = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '92%' },
  handle: { width: 40, height: 4, backgroundColor: COLORS.gray200, borderRadius: 2, alignSelf: 'center', marginTop: 10 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray100,
  },
  title: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.gray900 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.gray100, alignItems: 'center', justifyContent: 'center' },
  closeX: { fontSize: FONTS.sizes.sm, color: COLORS.gray600 },
  body: { padding: SPACING.xl },
  field: { marginBottom: SPACING.md },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray700, marginBottom: 6 },
  req: { color: COLORS.rose },
  input: {
    borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    fontSize: FONTS.sizes.base, color: COLORS.gray800, backgroundColor: COLORS.gray50,
  },
  inputMulti: { minHeight: 72, textAlignVertical: 'top', paddingTop: SPACING.sm },
  chipRow: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.gray200, backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray600 },
  chipTextActive: { color: COLORS.white },
  footer: {
    flexDirection: 'row', gap: SPACING.md, padding: SPACING.xl,
    borderTopWidth: 1, borderTopColor: COLORS.gray100,
  },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: COLORS.gray200, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center' },
  cancelText: { fontSize: FONTS.sizes.base, fontWeight: '600', color: COLORS.gray600 },
  saveBtn: { flex: 1, backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center' },
  saveText: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.white },
});