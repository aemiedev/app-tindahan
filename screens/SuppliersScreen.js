import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, Linking, Image, SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, serverTimestamp, query, orderBy,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../AuthContext';
import { SPACING } from '../theme';
import { PageTitle } from '../components/ui';
import { s, dt, ms, STATUS_COLORS } from './styles/Suppliers';
import { G } from './styles/theme.js';

// ── Autocomplete styles ────────────────────────────────────────────────────────
const ac = {
  inputIcon: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    zIndex: 999,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
  },
  dropRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  logoWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: 10,
  },
  logo: {
    width: 26,
    height: 26,
  },
  dropName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  dropMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },
  sep: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginHorizontal: 12,
  },
};

// ── Storage helpers ────────────────────────────────────────────────────────────
const SUPPLIERS_KEY = (uid) => `tindahero_suppliers_${uid}`;
const PENDING_KEY   = (uid) => `tindahero_suppliers_pending_${uid}`;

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
const CATEGORIES = [
  'All', 'Beverages', 'Snacks', 'Condiments',
  'Personal Care', 'Canned Goods', 'Rice & Grains', 'Others',
];
const STATUS_OPTIONS = ['Active', 'Inactive'];

// ── Company Autocomplete Hook ──────────────────────────────────────────────────
// Clearbit free API — no key needed. Skips fetch when offline.
function useCompanySuggest(queryText, isOnline) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading]         = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    const trimmed = queryText.trim();
    if (trimmed.length < 2 || !isOnline) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const url = `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(trimmed)}`;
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

//additional components used in SuppliersScreen that require styles from both Dashboard and Report screens
// ── Supplier Autocomplete Component ───────────────────────────────────────────
// label and required are props so it works for both Inventory and Suppliers screens
function SupplierAutocomplete({
  value,
  onChange,
  onSelect,
  isOnline,
  label = 'Supplier / Company Name',
  required = false,
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [logoErrors, setLogoErrors]     = useState({});  // tracks which logos failed to load
  const { suggestions, loading, clear } = useCompanySuggest(value, isOnline);

  // Reset logo errors whenever suggestions change (new search)
  useEffect(() => { setLogoErrors({}); }, [suggestions]);

  const handleTextChange = (text) => {
    onChange(text);
    setShowDropdown(true);
  };

  const handleSelect = (company) => {
    onChange(company.name);
    onSelect?.(company);
    setShowDropdown(false);
    clear();
  };

  const handleBlur = () => {
    setTimeout(() => setShowDropdown(false), 150);
  };

  const showList = showDropdown && (loading || suggestions.length > 0);

  return (
    <View style={ms.field}>
      <Text style={ms.label}>
        {label}
        {required && <Text style={ms.req}> *</Text>}
      </Text>

      <View style={{ position: 'relative' }}>
        <TextInput
          style={[ms.input, { paddingRight: 36 }]}
          placeholder={isOnline ? 'e.g. Coca-Cola Distributors PH' : 'e.g. Coca-Cola Distributors PH (offline — manual only)'}
          value={value}
          onChangeText={handleTextChange}
          onFocus={() => setShowDropdown(true)}
          onBlur={handleBlur}
          autoCapitalize="words"
        />
        {/* Right icon: spinner / clear / business icon */}
        <View style={ac.inputIcon}>
          {loading ? (
            <ActivityIndicator size="small" color={G.muted} />
          ) : value.length > 0 ? (
            <TouchableOpacity
              onPress={() => { onChange(''); clear(); }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color={G.muted} />
            </TouchableOpacity>
          ) : (
            <Ionicons
              name={isOnline ? 'business-outline' : 'business-outline'}
              size={16}
              color={isOnline ? G.muted : '#D1D5DB'}
            />
          )}
        </View>
      </View>

      {/* Offline hint */}
      {!isOnline && (
        <Text style={{ fontSize: 11, color: '#92400E', marginTop: 4 }}>
          {'⚡ Offline — company suggestions unavailable'}
        </Text>
      )}

      {/* Dropdown */}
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
                <TouchableOpacity
                  style={ac.dropRow}
                  onPress={() => handleSelect(item)}
                  activeOpacity={0.7}>
                  <View style={ac.logoWrap}>
                    {item.logo && !logoErrors[item.domain] ? (
                      <Image
                        source={{ uri: item.logo }}
                        style={ac.logo}
                        resizeMode="contain"
                        onError={() =>
                          setLogoErrors(prev => ({ ...prev, [item.domain]: true }))
                        }
                      />
                    ) : (
                      // Fallback: first letter of company name
                      <Text style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: G.g3,
                      }}>
                        {item.name?.[0]?.toUpperCase() || '?'}
                      </Text>
                    )}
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

// ── Supplier Form Modal ────────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: '', contact: '', email: '', address: '',
  products: '', category: 'Beverages', status: 'Active', notes: '',
  supplierLogo: null,
};

function SupplierFormModal({ visible, onClose, onSave, editItem, isOnline }) {
  const [form, setForm]                       = useState(EMPTY_FORM);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    if (visible) {
      setSelectedCompany(null);
      setForm(editItem ? {
        name:         editItem.name         || '',
        contact:      editItem.contact      || '',
        email:        editItem.email        || '',
        address:      editItem.address      || '',
        products:     editItem.products     || '',
        category:     editItem.category     || 'Beverages',
        status:       editItem.status       || 'Active',
        notes:        editItem.notes        || '',
        supplierLogo: editItem.supplierLogo || null,
      } : EMPTY_FORM);
    }
  }, [visible, editItem]);

  const set = useCallback((key, val) => setForm(f => ({ ...f, [key]: val })), []);

  const handleSave = () => {
    if (!form.name.trim())    { Alert.alert('Required', 'Supplier name is required.');   return; }
    if (!form.contact.trim()) { Alert.alert('Required', 'Contact number is required.'); return; }
    onClose();
    onSave({
      name:         form.name.trim(),
      contact:      form.contact.trim(),
      email:        form.email.trim(),
      address:      form.address.trim(),
      products:     form.products.trim(),
      category:     form.category,
      status:       form.status,
      notes:        form.notes.trim(),
      supplierLogo: selectedCompany?.logo || editItem?.supplierLogo || null,
    });
  };

 return (
  <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
    <View style={ms.overlay}>
      <View style={ms.sheet}>
        <View style={ms.handle} />

        <View style={ms.header}>
          <View style={ms.headerLeft}>
            <Ionicons name={editItem ? 'create-outline' : 'person-add-outline'} size={20} color={G.g3} />
            <Text style={ms.title}>{editItem ? 'Edit Supplier' : 'Add Supplier'}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
            <Ionicons name="close" size={16} color={G.muted} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={ms.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}  
          nestedScrollEnabled={true}>

          <SupplierAutocomplete
            value={form.name}
            onChange={v => set('name', v)}
            onSelect={(company) => setSelectedCompany(company)}
            isOnline={isOnline}
            label="Supplier / Company Name"
            required
          />

          <View style={ms.field}>
            <Text style={ms.label}>Contact Number <Text style={ms.req}>*</Text></Text>
            <TextInput
              style={ms.input}
              placeholder="e.g. 09171234567"
              value={form.contact}
              onChangeText={v => set('contact', v)}
              keyboardType="phone-pad" />
          </View>

          <View style={ms.field}>
            <Text style={ms.label}>Email Address</Text>
            <TextInput
              style={ms.input}
              placeholder="e.g. supplier@email.com (optional)"
              value={form.email}
              onChangeText={v => set('email', v)}
              keyboardType="email-address"
              autoCapitalize="none" />
          </View>

          <View style={ms.field}>
            <Text style={ms.label}>Address</Text>
            <TextInput
              style={[ms.input, ms.inputMulti]}
              placeholder="e.g. Brgy. San Antonio, Catbalogan City (optional)"
              value={form.address}
              onChangeText={v => set('address', v)}
              autoCapitalize="words"
              multiline
              numberOfLines={2} />
          </View>

          <View style={ms.field}>
            <Text style={ms.label}>Products Supplied</Text>
            <TextInput
              style={ms.input}
              placeholder="e.g. Coke, Sprite, Royal (optional)"
              value={form.products}
              onChangeText={v => set('products', v)}
              autoCapitalize="words" />
          </View>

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

          <View style={ms.field}>
            <Text style={ms.label}>Notes</Text>
            <TextInput
              style={[ms.input, ms.inputMulti]}
              placeholder="e.g. Delivers every Monday, minimum order ₱500 (optional)"
              value={form.notes}
              onChangeText={v => set('notes', v)}
              autoCapitalize="sentences"
              multiline
              numberOfLines={3} />
          </View>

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
  </Modal>
);
}
// ── Supplier Detail Modal ──────────────────────────────────────────────────────
function SupplierDetailModal({ visible, onClose, supplier, onEdit, onDelete }) {
  if (!supplier) return null;

  const callSupplier  = () => supplier.contact && Linking.openURL(`tel:${supplier.contact}`);
  const textSupplier  = () => supplier.contact && Linking.openURL(`sms:${supplier.contact}`);
  const emailSupplier = () => supplier.email   && Linking.openURL(`mailto:${supplier.email}`);

  const statusColor = STATUS_COLORS[supplier.status] || STATUS_COLORS.Active;

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <View style={dt.overlay}>
        <View style={dt.sheet}>
          <View style={dt.handle} />

          <View style={dt.header}>
            <TouchableOpacity onPress={onClose} style={dt.closeBtn}>
              <Ionicons name="close" size={16} color={G.muted} />
            </TouchableOpacity>
            <View style={dt.actions}>
              <TouchableOpacity onPress={onEdit} style={dt.editBtn}>
                <Ionicons name="create-outline" size={15} color={G.g2} />
                <Text style={dt.editText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onDelete} style={dt.deleteBtn}>
                <Ionicons name="trash-outline" size={17} color={G.red} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={dt.body}>
            <View style={dt.avatarRow}>
              {/* Show company logo if available, otherwise fall back to initial letter */}
              <View style={dt.avatar}>
                {supplier.supplierLogo ? (
                  <Image
                    source={{ uri: supplier.supplierLogo }}
                    style={{ width: 44, height: 44, borderRadius: 10 }}
                    resizeMode="contain"
                  />
                ) : (
                  <Text style={dt.avatarText}>{supplier.name?.[0]?.toUpperCase() || '?'}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={dt.name}>{supplier.name}</Text>
                <View style={[dt.statusBadge, { backgroundColor: statusColor.bg }]}>
                  <Text style={[dt.statusText, { color: statusColor.text }]}>{supplier.status}</Text>
                </View>
              </View>
            </View>

            <View style={dt.contactBtns}>
              <TouchableOpacity style={dt.contactBtn} onPress={callSupplier}>
                <Ionicons name="call-outline" size={22} color={G.g3} />
                <Text style={dt.contactLabel}>Call</Text>
              </TouchableOpacity>
              <TouchableOpacity style={dt.contactBtn} onPress={textSupplier}>
                <Ionicons name="chatbubble-outline" size={22} color={G.g3} />
                <Text style={dt.contactLabel}>Text</Text>
              </TouchableOpacity>
              {supplier.email ? (
                <TouchableOpacity style={dt.contactBtn} onPress={emailSupplier}>
                  <Ionicons name="mail-outline" size={22} color={G.g3} />
                  <Text style={dt.contactLabel}>Email</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {[
              { icon: 'phone-portrait-outline', label: 'Contact',  value: supplier.contact  },
              { icon: 'mail-outline',            label: 'Email',    value: supplier.email    },
              { icon: 'location-outline',        label: 'Address',  value: supplier.address  },
              { icon: 'cube-outline',            label: 'Products', value: supplier.products },
              { icon: 'pricetag-outline',        label: 'Category', value: supplier.category },
            ].filter(r => r.value).map(r => (
              <View key={r.label} style={dt.row}>
                <View style={dt.rowLabelWrap}>
                  <Ionicons name={r.icon} size={14} color={G.muted} />
                  <Text style={dt.rowLabel}>{r.label}</Text>
                </View>
                <Text style={dt.rowValue}>{r.value}</Text>
              </View>
            ))}

            {supplier.notes ? (
              <View style={dt.notesCard}>
                <View style={dt.notesLabelRow}>
                  <Ionicons name="document-text-outline" size={14} color={G.g3} />
                  <Text style={dt.notesLabel}>Notes</Text>
                </View>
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
        {/* Show company logo if available, otherwise show initial letter */}
        <View style={s.avatar}>
          {item.supplierLogo ? (
            <Image
              source={{ uri: item.supplierLogo }}
              style={{ width: 36, height: 36, borderRadius: 8 }}
              resizeMode="contain"
            />
          ) : (
            <Text style={s.avatarText}>{item.name?.[0]?.toUpperCase() || '?'}</Text>
          )}
        </View>
        <View style={s.cardInfo}>
          <Text style={s.cardName} numberOfLines={1}>{item.name}</Text>
          <View style={s.cardMeta}>
            <Ionicons name="phone-portrait-outline" size={11} color={G.muted} />
            <Text style={s.cardContact} numberOfLines={1}>{item.contact}</Text>
          </View>
          {item.products ? (
            <View style={s.cardMeta}>
              <Ionicons name="cube-outline" size={11} color={G.muted} />
              <Text style={s.cardProducts} numberOfLines={1}>{item.products}</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View style={s.cardRight}>
        <View style={[s.statusBadge, { backgroundColor: statusColor.bg }]}>
          <Text style={[s.statusText, { color: statusColor.text }]}>{item.status}</Text>
        </View>
        <Text style={s.cardCategory}>{item.category}</Text>
        {item.pendingSync && <Ionicons name="time-outline" size={13} color="#92400E" />}
      </View>
    </TouchableOpacity>
  );
});

// ── Skeleton ───────────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <View style={[s.card, { opacity: 0.5 }]}>
    <View style={s.cardLeft}>
      <View style={[s.avatar, { backgroundColor: G.sep }]} />
      <View style={s.cardInfo}>
        <View style={{ height: 14, width: 140, backgroundColor: G.sep, borderRadius: 4, marginBottom: 6 }} />
        <View style={{ height: 11, width: 100, backgroundColor: G.g6, borderRadius: 4 }} />
      </View>
    </View>
  </View>
);

// ── Main Screen ────────────────────────────────────────────────────────────────
export default function SuppliersScreen() {
  const { user } = useAuth();
  const [suppliers, setSuppliers]   = useState([]);
  const [firstLoad, setFirstLoad]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bgSyncing, setBgSyncing]   = useState(false);
  const [isOnline, setIsOnline]     = useState(true);
  const [search, setSearch]         = useState('');
  const [catFilter, setCatFilter]   = useState('All');
  const [modal, setModal]           = useState(false);
  const [editItem, setEditItem]     = useState(null);
  const [detailItem, setDetailItem] = useState(null);

  const suppliersRef = useRef(suppliers);
  const isSyncingRef = useRef(false);
  const isOnlineRef  = useRef(true);

  useEffect(() => { suppliersRef.current = suppliers; }, [suppliers]);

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
    const local = await loadLocal(SUPPLIERS_KEY(user.uid));
    setSuppliers(local);
    setFirstLoad(false);
    silentCloudSync();
  };

  const silentCloudSync = async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    setBgSyncing(true);
    try {
      const q        = query(collection(db, 'users', user.uid, 'suppliers'), orderBy('createdAt', 'desc'));
      const snapshot = await withTimeout(getDocs(q), 5000);
      const remote   = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      const current  = suppliersRef.current;
      const pending  = current.filter(s => s.pendingSync);
      const merged   = [...pending, ...remote.filter(r => !pending.find(p => p.id === r.id))];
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

  const flushPendingQueue = async () => {
    const queue = await loadLocal(PENDING_KEY(user.uid));
    if (!queue.length) return;
    const failed = [];
    for (const op of queue) {
      try {
        if (op.type === 'add') {
          const ref = await withTimeout(
            addDoc(collection(db, 'users', user.uid, 'suppliers'),
              { ...op.data, createdAt: serverTimestamp() }), 5000);
          const local   = await loadLocal(SUPPLIERS_KEY(user.uid));
          const updated = local.map(s => s.id === op.tempId ? { ...s, id: ref.id, pendingSync: false } : s);
          setSuppliers(updated);
          await saveLocal(SUPPLIERS_KEY(user.uid), updated);
        } else if (op.type === 'update') {
          await withTimeout(updateDoc(doc(db, 'users', user.uid, 'suppliers', op.id), op.data), 5000);
          const local   = await loadLocal(SUPPLIERS_KEY(user.uid));
          const updated = local.map(s => s.id === op.id ? { ...s, pendingSync: false } : s);
          setSuppliers(updated);
          await saveLocal(SUPPLIERS_KEY(user.uid), updated);
        } else if (op.type === 'delete') {
          if (!op.id.startsWith('temp_'))
            await withTimeout(deleteDoc(doc(db, 'users', user.uid, 'suppliers', op.id)), 5000);
        }
      } catch { failed.push(op); }
    }
    await saveLocal(PENDING_KEY(user.uid), failed);
  };

  const tryAdd = async (tempId, data) => {
    try {
      const ref = await withTimeout(
        addDoc(collection(db, 'users', user.uid, 'suppliers'),
          { ...data, createdAt: serverTimestamp() }), 5000);
      const local   = await loadLocal(SUPPLIERS_KEY(user.uid));
      const updated = local.map(s => s.id === tempId ? { ...s, id: ref.id, pendingSync: false } : s);
      setSuppliers(updated);
      await saveLocal(SUPPLIERS_KEY(user.uid), updated);
    } catch {
      setIsOnline(false); isOnlineRef.current = false;
      const queue = await loadLocal(PENDING_KEY(user.uid));
      await saveLocal(PENDING_KEY(user.uid), [...queue, { type: 'add', tempId, data }]);
    }
  };

  const tryUpdate = async (id, data) => {
    try {
      await withTimeout(updateDoc(doc(db, 'users', user.uid, 'suppliers', id), data), 5000);
      const local   = await loadLocal(SUPPLIERS_KEY(user.uid));
      const updated = local.map(s => s.id === id ? { ...s, pendingSync: false } : s);
      setSuppliers(updated);
      await saveLocal(SUPPLIERS_KEY(user.uid), updated);
    } catch {
      setIsOnline(false); isOnlineRef.current = false;
      const queue = await loadLocal(PENDING_KEY(user.uid));
      await saveLocal(PENDING_KEY(user.uid), [...queue, { type: 'update', id, data }]);
    }
  };

  const tryDelete = async (id) => {
    try {
      if (!id.startsWith('temp_'))
        await withTimeout(deleteDoc(doc(db, 'users', user.uid, 'suppliers', id)), 5000);
    } catch {
      setIsOnline(false); isOnlineRef.current = false;
      const queue = await loadLocal(PENDING_KEY(user.uid));
      await saveLocal(PENDING_KEY(user.uid), [...queue, { type: 'delete', id }]);
    }
  };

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
      s.id === editItem.id ? { ...s, ...data, updatedAt: new Date().toISOString(), pendingSync: true } : s
    );
    setSuppliers(updated);
    saveLocal(SUPPLIERS_KEY(user.uid), updated);
    setDetailItem(prev => prev ? { ...prev, ...data } : null);
    setEditItem(null);
    tryUpdate(editItem.id, data);
  }, [editItem, user]);

  const handleDelete = useCallback((item) => {
    Alert.alert('Delete Supplier', `Remove "${item.name}" from your suppliers?`, [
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
    ]);
  }, [user]);

  const openEdit = useCallback((item) => {
    setDetailItem(null);
    setEditItem(item);
    setModal(true);
  }, []);

  const closeModal = useCallback(() => { setModal(false); setEditItem(null); }, []);
  const onRefresh  = useCallback(async () => { setRefreshing(true); await silentCloudSync(); setRefreshing(false); }, []);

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

  return (
    <View style={s.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            colors={[G.g3]} tintColor={G.g3} />
        }>

        <PageTitle title="Suppliers" subtitle="Manage your product suppliers" />

        {/* Banners */}
        {!isOnline ? (
          <View style={s.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={14} color="#92400E" />
            <Text style={s.offlineText}>
              {'Offline · '}
              {pendingCount > 0
                ? `${pendingCount} change${pendingCount > 1 ? 's' : ''} will sync when online`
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

        {/* Summary pills */}
        <View style={s.pills}>
          <View style={[s.pill, { backgroundColor: G.g7 }]}>
            <Text style={[s.pillCount, { color: G.g2 }]}>{activeCount}</Text>
            <Text style={[s.pillLabel, { color: G.g2 }]}>Active</Text>
          </View>
          <View style={[s.pill, { backgroundColor: '#FEF2F2' }]}>
            <Text style={[s.pillCount, { color: '#991B1B' }]}>{inactiveCount}</Text>
            <Text style={[s.pillLabel, { color: '#991B1B' }]}>Inactive</Text>
          </View>
          <View style={[s.pill, { backgroundColor: G.g6 }]}>
            <Text style={[s.pillCount, { color: G.g2 }]}>{suppliers.length}</Text>
            <Text style={[s.pillLabel, { color: G.g2 }]}>Total</Text>
          </View>
        </View>

        {/* Search */}
        <View style={s.searchBar}>
          <Ionicons name="search-outline" size={16} style={{ marginRight: SPACING.sm }} />
          <TextInput
            style={s.searchInput}
            placeholder="Search name, contact, products…"
            value={search}
            onChangeText={setSearch} />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={16} color={G.g5} />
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

        {/* List */}
        {firstLoad ? (
          <View style={s.listWrap}>
            {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
          </View>
        ) : filtered.length === 0 ? (
          <View style={s.empty}>
            <Ionicons
              name={suppliers.length === 0 ? 'car-outline' : 'search-outline'}
              size={52} color={G.g6}
              style={{ marginBottom: 12 }} />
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
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <Ionicons name="arrow-down-outline" size={11} color={G.gray} />
                <Text style={s.listSub}>Pull to sync</Text>
              </View>
            </View>
            {filtered.map(item => (
              <SupplierCard key={item.id} item={item} onPress={setDetailItem} />
            ))}
          </View>
        )}

      </ScrollView>

      <TouchableOpacity style={s.fab} onPress={() => setModal(true)} activeOpacity={0.85}>
        <Ionicons name="add" size={30} color={G.white} />
      </TouchableOpacity>

      <SupplierFormModal
        visible={modal}
        onClose={closeModal}
        onSave={editItem ? handleEdit : handleAdd}
        editItem={editItem}
        isOnline={isOnline}
      />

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