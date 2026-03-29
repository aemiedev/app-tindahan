import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, Image, SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../AuthContext';
import { SPACING } from '../theme';
import { Badge, MiniBar, PageTitle } from '../components/ui';
import { s, sk, ms } from './styles/Inventory';
import { G } from './styles/theme.js';

// ── Store ──────────────────────────────────────────────────────────────────────
import {
  useTindaStore,
  syncProducts,
  addProduct,
  editProduct,
  deleteProduct,
} from '../store/TindaStore';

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

const ALL_ICON = 'grid-outline';

// ── Markup presets (%) ─────────────────────────────────────────────────────────
const MARKUP_PRESETS = ['10', '15', '20', '25', '30', '50'];

const getStatus = (stock, low) => {
  if (stock <= 0)   return 'Out of Stock';
  if (stock <= low) return 'Low Stock';
  return 'In Stock';
};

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
  markup: '20', // default 20% markup
};

function ProductFormModal({ visible, onClose, onSave, editItem, isOnline }) {
  const [form, setForm]                       = useState(EMPTY_FORM);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    if (visible) {
      setSelectedCompany(null);
      if (editItem) {
        // Back-calculate the markup from the saved price and cost when editing
        const savedPrice  = editItem.price || 0;
        const savedCost   = editItem.cost  || 0;
        const backMarkup  =
          savedCost > 0
            ? String(Math.round(((savedPrice - savedCost) / savedCost) * 100))
            : '20';

        setForm({
          name:     editItem.name      || '',
          sku:      editItem.sku       || '',
          price:    String(savedPrice),
          cost:     String(savedCost),
          stock:    String(editItem.stock    || ''),
          low:      String(editItem.low      || ''),
          category: editItem.category        || 'Beverages',
          supplier: editItem.supplier        || '',
          markup:   backMarkup,
        });
      } else {
        setForm(EMPTY_FORM);
      }
    }
  }, [visible, editItem]);

  const set = useCallback((key, val) => setForm(f => ({ ...f, [key]: val })), []);

  // ── Auto-calculate SRP whenever cost or markup changes ──────────────────────
  // Uses a ref to avoid triggering when the user manually overrides price.
  const prevCostMarkup = useRef({ cost: '', markup: '20' });

  useEffect(() => {
    const costNum   = parseFloat(form.cost);
    const markupNum = parseFloat(form.markup);

    // Only auto-fill if cost or markup actually changed (not a manual price edit)
    if (
      form.cost   === prevCostMarkup.current.cost &&
      form.markup === prevCostMarkup.current.markup
    ) return;

    prevCostMarkup.current = { cost: form.cost, markup: form.markup };

    if (!isNaN(costNum) && costNum > 0 && !isNaN(markupNum) && markupNum >= 0) {
      const computed = (costNum * (1 + markupNum / 100)).toFixed(2);
      setForm(f => ({ ...f, price: computed }));
    }
  }, [form.cost, form.markup]);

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

              {/* Row 1: Cost + Markup */}
              <View style={ms.row2}>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>Cost Price (₱)</Text>
                  <TextInput
                    style={ms.input}
                    placeholder="0.00"
                    value={form.cost}
                    onChangeText={v => set('cost', v)}
                    keyboardType="decimal-pad" />
                </View>
                <View style={[ms.field, { flex: 1 }]}>
                  <Text style={ms.label}>Markup (%)</Text>
                  <TextInput
                    style={ms.input}
                    placeholder="20"
                    value={form.markup}
                    onChangeText={v => set('markup', v)}
                    keyboardType="decimal-pad" />
                </View>
              </View>

              {/* Markup quick-select presets */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 10, marginTop: -4 }}>
                <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 2 }}>
                  {MARKUP_PRESETS.map(p => (
                    <TouchableOpacity
                      key={p}
                      onPress={() => set('markup', p)}
                      style={[
                        ms.catChip,
                        form.markup === p && ms.catChipActive,
                        { paddingHorizontal: 12 },
                      ]}>
                      <Text style={[ms.catChipText, form.markup === p && ms.catChipTextActive]}>
                        {p}%
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              {/* SRP — auto-filled, still manually editable */}
              <View style={ms.field}>
                <Text style={ms.label}>
                  {'Selling Price / SRP (₱) '}
                  <Text style={ms.req}>*</Text>
                </Text>
                <TextInput
                  style={[
                    ms.input,
                    {
                      backgroundColor: '#F0FDF4',
                      color: '#166534',
                      fontWeight: '700',
                    },
                  ]}
                  placeholder="Auto-calculated · tap to override"
                  placeholderTextColor="#6EE7B7"
                  value={form.price}
                  onChangeText={v => set('price', v)}
                  keyboardType="decimal-pad" />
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

// ── Product Row ────────────────────────────────────────────────────────────────
const ProductRow = React.memo(({ item, onEdit, onDelete }) => {
  const low = item.low || 5;
  const barColor = item.stock <= 0   ? G.red
    : item.stock <= low ? '#F59E0B' : G.g3;

  return (
    <View style={s.row}>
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

  // ── All data + sync state from the shared store ───────────────────────────
  const {
    products,
    isOnline,
    bgSyncing,
    prodCacheExpired: cacheExpired,
    prodLastSynced:   lastSynced,
    pendingProdCount: pendingCount,
  } = useTindaStore();

  // ── Local UI-only state ───────────────────────────────────────────────────
  const [firstLoad,  setFirstLoad]  = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search,     setSearch]     = useState('');
  const [cat,        setCat]        = useState('All');
  const [modal,      setModal]      = useState(false);
  const [editItem,   setEditItem]   = useState(null);

  // ── firstLoad: flip off once the store has products or after a short delay ─
  useEffect(() => {
    if (!firstLoad) return;
    if (products.length > 0) { setFirstLoad(false); return; }
    const t = setTimeout(() => setFirstLoad(false), 600);
    return () => clearTimeout(t);
  }, [products, firstLoad]);

  // ── Pull-to-refresh ────────────────────────────────────────────────────────
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (user?.uid) await syncProducts(user.uid);
    setRefreshing(false);
  }, [user]);

  // ── CRUD ───────────────────────────────────────────────────────────────────
  const handleAdd = useCallback((data) => {
    if (user?.uid) addProduct(user.uid, data);
  }, [user]);

  const handleEdit = useCallback((data) => {
    if (user?.uid && editItem?.id) {
      editProduct(user.uid, editItem.id, data);
      setEditItem(null);
    }
  }, [user, editItem]);

  const handleDelete = useCallback((item) => {
    Alert.alert('Delete Product', `Remove "${item.name}" from inventory?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => { if (user?.uid) deleteProduct(user.uid, item.id); },
      },
    ]);
  }, [user]);

  const openEdit   = useCallback((item) => { setEditItem(item); setModal(true); }, []);
  const closeModal = useCallback(() => { setModal(false); setEditItem(null); }, []);

  // ── Derived ───────────────────────────────────────────────────────────────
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

  // ── Cache age label ───────────────────────────────────────────────────────
  const cacheAgeLabel = useMemo(() => {
    if (!lastSynced) return null;
    const diffMs   = Date.now() - lastSynced;
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const diffHrs  = Math.floor(diffMs / (60 * 60 * 1000));
    if (diffDays >= 1) return `${diffDays}d ago`;
    if (diffHrs  >= 1) return `${diffHrs}h ago`;
    return 'just now';
  }, [lastSynced]);

  // ── Render ────────────────────────────────────────────────────────────────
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

        {/* ── Sync / cache banners ── */}
        {cacheExpired ? (
          <View style={[s.offlineBanner, { borderColor: '#991B1B', backgroundColor: '#FEF2F2' }]}>
            <Ionicons name="warning-outline" size={15} color="#991B1B" />
            <Text style={[s.offlineText, { color: '#991B1B', flex: 1 }]}>
              {'Offline cache expired · Connect to refresh your inventory'}
            </Text>
          </View>
        ) : !isOnline ? (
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
                      cacheExpired      ? 'cloud-offline-outline'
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