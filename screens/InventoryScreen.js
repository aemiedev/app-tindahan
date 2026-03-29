import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, Image, SafeAreaView, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../AuthContext';
import { SPACING } from '../theme';
import { Badge, MiniBar, PageTitle } from '../components/ui';
import { s, sk, ms } from './styles/Inventory';
import { G } from './styles/theme.js';
import { CameraView, useCameraPermissions } from 'expo-camera';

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

// ── Barcode scanner styles ─────────────────────────────────────────────────────
const bs = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#000',
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  middleRow: {
    flexDirection: 'row',
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  scanWindow: {
    width: 260,
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute', top: 0, left: 0,
    width: 28, height: 28,
    borderTopWidth: 3, borderLeftWidth: 3,
    borderColor: '#2A9D8F', borderTopLeftRadius: 12,
  },
  cornerTR: {
    position: 'absolute', top: 0, right: 0,
    width: 28, height: 28,
    borderTopWidth: 3, borderRightWidth: 3,
    borderColor: '#2A9D8F', borderTopRightRadius: 12,
  },
  cornerBL: {
    position: 'absolute', bottom: 0, left: 0,
    width: 28, height: 28,
    borderBottomWidth: 3, borderLeftWidth: 3,
    borderColor: '#2A9D8F', borderBottomLeftRadius: 12,
  },
  cornerBR: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28,
    borderBottomWidth: 3, borderRightWidth: 3,
    borderColor: '#2A9D8F', borderBottomRightRadius: 12,
  },
  bottomOverlay: {
    flex: 2,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    paddingTop: 28,
    gap: 12,
  },
  scanHint: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.9,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  scanSubHint: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  lookupBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(42,157,143,0.25)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(42,157,143,0.5)',
    marginTop: 4,
  },
  lookupText: {
    color: '#2A9D8F',
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    position: 'absolute',
    top: 52,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
scanBtn: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  backgroundColor: '#535555',
  borderRadius: 14,
  paddingHorizontal: 20,
  paddingVertical: 13,
  marginTop: 12,
  alignSelf: 'center',
  width: '100%',
  shadowColor: '#1A6B62',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.3,
  shadowRadius: 8,
  elevation: 5,
},
scanBtnText: {
  fontSize: 15,
  fontWeight: '800',
  color: '#fff',
  letterSpacing: 0.3,
},
fastBadge: {
  backgroundColor: 'rgba(255,255,255,0.25)',
  borderRadius: 6,
  paddingHorizontal: 7,
  paddingVertical: 3,
  marginLeft: 2,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.35)',
},
fastBadgeText: {
  color: '#fff',
  fontSize: 10,
  fontWeight: '900',
  letterSpacing: 0.5,
},
  scannedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(22,101,52,0.15)',
  },
  scannedPillText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '600',
    flex: 1,
  },
  scannedPillWarn: {
    color: '#92400E',
  },
});

// ── Constants ──────────────────────────────────────────────────────────────────
const CATEGORIES = [
  'All', 'Beverages', 'Snacks', 'Condiments',
  'Personal Care', 'Canned Goods', 'Rice & Grains', 'Others',
];

const ALL_ICON = 'grid-outline';

// ── Markup presets (%) ─────────────────────────────────────────────────────────
const MARKUP_PRESETS = ['10', '15', '20', '25', '30', '50'];

// ── Open Food Facts category → app category mapping ───────────────────────────
const OFFCategoryMap = {
  'beverages':     'Beverages',
  'drinks':        'Beverages',
  'waters':        'Beverages',
  'juices':        'Beverages',
  'sodas':         'Beverages',
  'snacks':        'Snacks',
  'chips':         'Snacks',
  'biscuits':      'Snacks',
  'crackers':      'Snacks',
  'candies':       'Snacks',
  'chocolates':    'Snacks',
  'condiments':    'Condiments',
  'sauces':        'Condiments',
  'vinegars':      'Condiments',
  'oils':          'Condiments',
  'canned':        'Canned Goods',
  'preserved':     'Canned Goods',
  'sardines':      'Canned Goods',
  'personal-care': 'Personal Care',
  'hygiene':       'Personal Care',
  'soaps':         'Personal Care',
  'shampoos':      'Personal Care',
  'rice':          'Rice & Grains',
  'grains':        'Rice & Grains',
  'cereals':       'Rice & Grains',
};

const mapOFFCategory = (tags = []) => {
  for (const tag of tags) {
    const key = tag.replace(/^en:/, '').toLowerCase();
    for (const [pattern, appCat] of Object.entries(OFFCategoryMap)) {
      if (key.includes(pattern)) return appCat;
    }
  }
  return null;
};

const getStatus = (stock, low) => {
  if (stock <= 0)   return 'Out of Stock';
  if (stock <= low) return 'Low Stock';
  return 'In Stock';
};

// ── Barcode product lookup via Open Food Facts (free, no API key needed) ───────
const lookupBarcode = async (barcode) => {
  try {
    const res  = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
      { headers: { 'User-Agent': 'TindaHero/1.0' } }
    );
    const json = await res.json();
    if (json.status !== 1 || !json.product) return null;

    const p        = json.product;
    const name     = p.product_name || p.product_name_en || p.generic_name || null;
    const brand    = p.brands ? p.brands.split(',')[0].trim() : null;
    const category = mapOFFCategory(p.categories_tags || []);

    return {
      name:     name ? (brand ? `${brand} ${name}` : name) : null,
      category: category || null,
    };
  } catch {
    return null;
  }
};

// ── Barcode Scanner Modal ──────────────────────────────────────────────────────
function BarcodeScannerModal({ visible, onClose, onScanned }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [looking, setLooking] = useState(false);

  useEffect(() => {
    if (visible) {
      setScanned(false);
      setLooking(false);
      if (!permission?.granted) requestPermission();
    }
  }, [visible]);

  const handleBarCodeScanned = useCallback(async ({ data }) => {
    if (scanned) return;
    setScanned(true);
    setLooking(true);
    const info = await lookupBarcode(data);
    setLooking(false);
    onScanned({ barcode: data, info });
    onClose();
  }, [scanned, onScanned, onClose]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <View style={bs.overlay}>
        <TouchableOpacity style={bs.closeBtn} onPress={onClose}>
          <Ionicons name="close" size={20} color="#fff" />
        </TouchableOpacity>

        {!permission ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color="#2A9D8F" size="large" />
            <Text style={[bs.scanHint, { marginTop: 16 }]}>Requesting camera access…</Text>
          </View>
        ) : !permission.granted ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
            <Ionicons name="camera-off-outline" size={48} color="rgba(255,255,255,0.4)" />
            <Text style={[bs.scanHint, { marginTop: 16 }]}>Camera access denied</Text>
            <Text style={[bs.scanSubHint, { marginTop: 8 }]}>
              {'Go to Settings → TindaHero → Camera and enable access.'}
            </Text>
          </View>
        ) : (
          <>
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'qr'],
              }}
            />
            <View style={bs.topOverlay} />
            <View style={bs.middleRow}>
              <View style={bs.sideOverlay} />
              <View style={bs.scanWindow}>
                <View style={bs.cornerTL} />
                <View style={bs.cornerTR} />
                <View style={bs.cornerBL} />
                <View style={bs.cornerBR} />
              </View>
              <View style={bs.sideOverlay} />
            </View>
            <View style={bs.bottomOverlay}>
              {looking ? (
                <>
                  <ActivityIndicator color="#2A9D8F" size="small" />
                  <Text style={bs.scanHint}>Looking up product…</Text>
                </>
              ) : (
                <>
                  <Text style={bs.scanHint}>Point at the barcode on the product</Text>
                  <Text style={bs.scanSubHint}>Supports UPC, EAN-13, QR, and more</Text>
                  <View style={bs.lookupBadge}>
                    <Ionicons name="cloud-outline" size={13} color="#2A9D8F" />
                    <Text style={bs.lookupText}>Auto-fills product info if found online</Text>
                  </View>
                </>
              )}
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}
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
  markup: '20',
};

function ProductFormModal({ visible, onClose, onSave, editItem, isOnline }) {
  const [form, setForm]                       = useState(EMPTY_FORM);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [scannerVisible,  setScannerVisible]  = useState(false);
  const [lastScan,        setLastScan]        = useState(null);

  useEffect(() => {
    if (visible) {
      setSelectedCompany(null);
      setLastScan(null);
      if (editItem) {
        const savedPrice = editItem.price || 0;
        const savedCost  = editItem.cost  || 0;
        const backMarkup =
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
  const prevCostMarkup = useRef({ cost: '', markup: '20' });

  useEffect(() => {
    const costNum   = parseFloat(form.cost);
    const markupNum = parseFloat(form.markup);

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

  // ── Handle barcode scan result ──────────────────────────────────────────────
  const handleScanned = useCallback(({ barcode, info }) => {
    setLastScan({ barcode, found: !!info?.name });

    setForm(f => ({
      ...f,
      // Always fill SKU with the raw barcode number
      sku: barcode,
      // Only fill name/category if the field is still empty — never overwrite
      name:     (!f.name.trim() && info?.name)  ? info.name     : f.name,
      category: info?.category                  ? info.category : f.category,
    }));
  }, []);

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
    <>
      {/* Scanner sits outside the bottom-sheet modal so it can go full-screen */}
      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScanned={handleScanned}
      />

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

                {/* ── SKU field + Scan button ── */}
                <View style={ms.field}>
                  <Text style={ms.label}>SKU / Barcode</Text>
                  <TextInput
                    style={ms.input}
                    placeholder="e.g. BEV-001 · or scan below"
                    value={form.sku}
                    onChangeText={v => set('sku', v)}
                    autoCapitalize="characters" />

                  {/* Primary action: scan button */}
                  <TouchableOpacity
                    style={bs.scanBtn}
                    onPress={() => setScannerVisible(true)}
                    activeOpacity={0.75}>
                    <Ionicons name="barcode-outline" size={17} color="#2A9D8F" />
                    <Text style={bs.scanBtnText}>Scan Barcode</Text>
                    <View style={bs.fastBadge}>
                      <Text style={bs.fastBadgeText}>FAST</Text>
                    </View>
                  </TouchableOpacity>

                  {/* Result pill — shown after a scan */}
                  {lastScan && (
                    <View style={bs.scannedPill}>
                      <Ionicons
                        name={lastScan.found ? 'checkmark-circle' : 'scan-circle-outline'}
                        size={14}
                        color={lastScan.found ? '#166534' : '#92400E'}
                      />
                      <Text
                        style={[bs.scannedPillText, !lastScan.found && bs.scannedPillWarn]}
                        numberOfLines={1}>
                        {lastScan.found
                          ? 'Scanned · Product info auto-filled'
                          : 'Scanned · SKU set (not found online)'}
                      </Text>
                      <TouchableOpacity
                        onPress={() => setLastScan(null)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <Ionicons name="close-circle" size={13} color="#9CA3AF" />
                      </TouchableOpacity>
                    </View>
                  )}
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

                {/* Cost + Markup side by side */}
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
                      { backgroundColor: '#F0FDF4', color: '#166534', fontWeight: '700' },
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
    </>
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

  const {
    products,
    isOnline,
    bgSyncing,
    prodCacheExpired: cacheExpired,
    prodLastSynced:   lastSynced,
    pendingProdCount: pendingCount,
  } = useTindaStore();

  const [firstLoad,  setFirstLoad]  = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search,     setSearch]     = useState('');
  const [cat,        setCat]        = useState('All');
  const [modal,      setModal]      = useState(false);
  const [editItem,   setEditItem]   = useState(null);

  useEffect(() => {
    if (!firstLoad) return;
    if (products.length > 0) { setFirstLoad(false); return; }
    const t = setTimeout(() => setFirstLoad(false), 600);
    return () => clearTimeout(t);
  }, [products, firstLoad]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (user?.uid) await syncProducts(user.uid);
    setRefreshing(false);
  }, [user]);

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

  const cacheAgeLabel = useMemo(() => {
    if (!lastSynced) return null;
    const diffMs   = Date.now() - lastSynced;
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const diffHrs  = Math.floor(diffMs / (60 * 60 * 1000));
    if (diffDays >= 1) return `${diffDays}d ago`;
    if (diffHrs  >= 1) return `${diffHrs}h ago`;
    return 'just now';
  }, [lastSynced]);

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