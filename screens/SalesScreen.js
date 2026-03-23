import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, RefreshControl,
  KeyboardAvoidingView, Platform, FlatList, Image
} from 'react-native';
import { useAuth } from '../AuthContext';
import { SPACING } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PageTitle } from '../components/ui';
import { s, ms } from './styles/sales.js';
import { G, C, GR } from './styles/theme.js';

// ── Store ──────────────────────────────────────────────────────────────────────
import {
  useTindaStore,
  syncSales,
  recordSale,
} from '../store/TindaStore';

// ── Date normaliser ────────────────────────────────────────────────────────────
const toISO = (value) => {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000).toISOString();
  return new Date(value).toISOString();
};

// ── Date formatters ────────────────────────────────────────────────────────────
const formatFullDate = (v) =>
  new Date(toISO(v)).toLocaleDateString('en-PH', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });
const formatTime = (v) =>
  new Date(toISO(v)).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
const isToday = (v) =>
  new Date(toISO(v)).toDateString() === new Date().toDateString();

// ── Month key helpers ─────────────────────────────────────────────────────────
const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const getMonthKey     = (v)   => { const d = new Date(toISO(v)); return `${d.getFullYear()}-${d.getMonth()}`; };
const currentMonthKey = ()    => { const n = new Date(); return `${n.getFullYear()}-${n.getMonth()}`; };
const parseMonthKey   = (key) => { const [y, m] = key.split('-').map(Number); return { year: y, month: m }; };
const monthKeyToLabel = (key) => { const { year, month } = parseMonthKey(key); return `${MONTH_NAMES[month]} ${year}`; };
const isInMonth       = (v, key) => getMonthKey(v) === key;

// ── Week-of-month helpers ─────────────────────────────────────────────────────
const getCurrentWeekOfMonth = () => Math.min(Math.ceil(new Date().getDate() / 7), 4);

const getWeeksForMonthKey = (key) => {
  const { year, month } = parseMonthKey(key);
  const lastDay   = new Date(year, month + 1, 0).getDate();
  const now       = new Date();
  const isCurrent = year === now.getFullYear() && month === now.getMonth();
  const maxWeek   = isCurrent ? getCurrentWeekOfMonth() : 4;
  return Array.from({ length: maxWeek }, (_, i) => {
    const num   = i + 1;
    const start = (num - 1) * 7 + 1;
    const end   = num === 4 ? lastDay : Math.min(num * 7, lastDay);
    const isCur = isCurrent && num === getCurrentWeekOfMonth();
    return { num, start, end, isCurrent: isCur };
  });
};

const isInWeekOfKey = (v, key, weekNum) => {
  const { year, month } = parseMonthKey(key);
  const d = new Date(toISO(v));
  if (d.getFullYear() !== year || d.getMonth() !== month) return false;
  const day     = d.getDate();
  const start   = (weekNum - 1) * 7 + 1;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const end     = weekNum === 4 ? lastDay : weekNum * 7;
  return day >= start && day <= end;
};

// ── Constants ──────────────────────────────────────────────────────────────────
const PAYMENT_METHODS = ['Cash', 'GCash', 'Maya', 'Credit'];
const PAYMENT_ICONS = {
  Cash: 'cash-outline', GCash: 'phone-portrait-outline',
  Maya: 'wallet-outline', Credit: 'card-outline',
};
const CATEGORY_ICONS = {
  'Beverages': 'cafe-outline', 'Snacks': 'fast-food-outline',
  'Condiments': 'nutrition-outline', 'Personal Care': 'sparkles-outline',
  'Canned Goods': 'layers-outline', 'Rice & Grains': 'leaf-outline',
  'Others': 'cube-outline',
};
const getCategoryIcon = (item) =>
  item?.categoryIcon || CATEGORY_ICONS[item?.category] || 'cube-outline';

// ── Product Icon ───────────────────────────────────────────────────────────────
function ProductIcon({ item, size = 20, color }) {
  if (item?.supplierLogo) {
    return <Image source={{ uri: item.supplierLogo }}
      style={{ width: size, height: size, borderRadius: 4 }} resizeMode="contain" />;
  }
  return <Ionicons name={getCategoryIcon(item)} size={size} color={color || G.g3} />;
}

// ── Record Sale Modal ──────────────────────────────────────────────────────────
// products prop now comes from the store — always the latest prices/stock.
function RecordSaleModal({ visible, onClose, onSave, products }) {
  const [step, setStep]         = useState(1);
  const [selected, setSelected] = useState(null);
  const [qty, setQty]           = useState('1');
  const [payment, setPayment]   = useState('Cash');
  const [note, setNote]         = useState('');
  const [search, setSearch]     = useState('');

  useEffect(() => {
    if (visible) { setStep(1); setSelected(null); setQty('1'); setPayment('Cash'); setNote(''); setSearch(''); }
  }, [visible]);

  const filteredProducts = useMemo(() =>
    products.filter(p => p.stock > 0 && p.name.toLowerCase().includes(search.toLowerCase())),
    [products, search]);

  const selectProduct = (p) => { setSelected(p); setStep(2); };
  const total  = selected ? (parseFloat(qty) || 0) * selected.price : 0;
  const profit = selected ? ((selected.price - (selected.cost || 0)) * (parseFloat(qty) || 0)) : 0;

  const handleSave = () => {
    const q = parseInt(qty);
    if (!q || q <= 0) { Alert.alert('Invalid', 'Enter a valid quantity.'); return; }
    if (q > selected.stock) { Alert.alert('Not Enough Stock', `Only ${selected.stock} units available.`); return; }
    onClose();
    onSave({
      productId:    selected.id,
      productName:  selected.name,
      category:     selected.category,
      categoryIcon: selected.categoryIcon || getCategoryIcon(selected),
      supplierLogo: selected.supplierLogo || null,
      qty: q,
      price: selected.price,
      cost:  selected.cost || 0,
      total, profit, payment,
      note: note.trim(),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: 'flex-end' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={ms.overlay}>
          <View style={ms.sheet}>
            <View style={ms.handle} />
            <View style={ms.header}>
              <View style={ms.headerLeft}>
                {step === 2 && (
                  <TouchableOpacity onPress={() => setStep(1)} style={ms.backBtn}>
                    <Ionicons name="arrow-back-outline" size={17} color={G.muted} />
                  </TouchableOpacity>
                )}
                <Text style={ms.title}>{step === 1 ? 'Select Product' : 'Record Sale'}</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
                <Ionicons name="close" size={17} color={G.muted} />
              </TouchableOpacity>
            </View>

            {step === 1 && (
              <View style={{ flex: 1 }}>
                <View style={ms.searchWrap}>
                  <Ionicons name="search-outline" size={16} color={G.muted} />
                  <TextInput style={ms.searchInput} placeholder="Search products with stock…"
                    placeholderTextColor={G.gray} value={search} onChangeText={setSearch} />
                </View>
                {filteredProducts.length === 0 ? (
                  <View style={ms.emptyWrap}>
                    <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: G.g7,
                      alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.10)' }}>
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
                      <TouchableOpacity style={ms.productRow} onPress={() => selectProduct(item)} activeOpacity={0.7}>
                        <View style={ms.productEmoji}><ProductIcon item={item} size={20} /></View>
                        <View style={ms.productInfo}>
                          <Text style={ms.productName} numberOfLines={1}>{item.name}</Text>
                          <Text style={ms.productMeta}>{`${item.category} · ${item.stock} in stock`}</Text>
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

            {step === 2 && selected && (
              <View style={{ flex: 1 }}>
                <ScrollView style={{ flex: 1 }} contentContainerStyle={ms.body}
                  keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <View style={ms.selectedCard}>
                    <LinearGradient colors={[C.g2, C.g3]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                      <View style={ms.selectedCardInner}>
                        <View style={ms.selectedIconWrap}>
                          <ProductIcon item={selected} size={26} color="rgba(255,255,255,0.90)" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={ms.selectedName}>{selected.name}</Text>
                          <Text style={ms.selectedMeta}>{`₱${selected.price} per unit · ${selected.stock} in stock`}</Text>
                        </View>
                      </View>
                    </LinearGradient>
                  </View>

                  <View style={ms.field}>
                    <Text style={ms.label}>Quantity</Text>
                    <View style={ms.qtyRow}>
                      <TouchableOpacity style={ms.qtyBtn}
                        onPress={() => setQty(q => String(Math.max(1, (parseInt(q) || 1) - 1)))}>
                        <Ionicons name="remove" size={20} color="#fff" />
                      </TouchableOpacity>
                      <TextInput style={ms.qtyInput} value={qty} onChangeText={setQty}
                        keyboardType="number-pad" textAlign="center" />
                      <TouchableOpacity style={ms.qtyBtn}
                        onPress={() => setQty(q => String(Math.min(selected.stock, (parseInt(q) || 0) + 1)))}>
                        <Ionicons name="add" size={20} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={ms.totalCard}>
                    <LinearGradient colors={['#0F2A35', '#1B3E4F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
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

                  <View style={ms.field}>
                    <Text style={ms.label}>Payment Method</Text>
                    <View style={ms.paymentRow}>
                      {PAYMENT_METHODS.map(m => (
                        <TouchableOpacity key={m} onPress={() => setPayment(m)}
                          style={[ms.payChip, payment === m && ms.payChipActive]}>
                          <Ionicons name={PAYMENT_ICONS[m]} size={15} color={payment === m ? '#fff' : G.muted} />
                          <Text style={[ms.payText, payment === m && ms.payTextActive]}>{m}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={ms.field}>
                    <Text style={ms.label}>Note (optional)</Text>
                    <TextInput style={ms.input} placeholder="e.g. Regular customer, bulk order…"
                      placeholderTextColor={G.gray} value={note} onChangeText={setNote}
                      autoCapitalize="sentences" />
                  </View>
                  <View style={{ height: 8 }} />
                </ScrollView>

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
    <View style={s.saleEmoji}><ProductIcon item={item} size={20} /></View>
    <View style={s.saleMain}>
      <Text style={s.saleName} numberOfLines={1}>{item.productName}</Text>
      <View style={s.saleMetaRow}>
        <Text style={s.saleMeta}>{`${item.qty} × ₱${item.price}`}</Text>
        <View style={s.salePayChip}>
          <Ionicons name={PAYMENT_ICONS[item.payment] || 'cash-outline'} size={11} color={G.g4} />
          <Text style={s.salePayText}>{item.payment}</Text>
        </View>
      </View>
      <Text style={s.saleDateFull}>{formatFullDate(item.createdAt)}</Text>
      {item.note ? <Text style={s.saleNote}>{`"${item.note}"`}</Text> : null}
    </View>
    <View style={s.saleRight}>
      <Text style={s.saleTotal}>{`₱${item.total?.toFixed(2)}`}</Text>
      <Text style={s.saleTime}>{formatTime(item.createdAt)}</Text>
      {item.pendingSync && <Ionicons name="time-outline" size={11} color="#92400E" />}
    </View>
  </View>
));

// ── Month strip ────────────────────────────────────────────────────────────────
function MonthStrip({ months, selectedKey, onSelect }) {
  return (
    <View style={s.stripBlock}>
      <Text style={s.stripSectionLabel}>Month</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.stripScroll}>
        {months.map(({ key, shortName, year, count }) => {
          const active = key === selectedKey;
          return (
            <TouchableOpacity key={key} onPress={() => onSelect(key)} activeOpacity={0.75}
              style={[s.mChip, active && s.mChipActive]}>
              {active && <View style={s.mDot} />}
              <Text style={[s.mName, active && s.mNameActive]}>{shortName}</Text>
              <Text style={[s.mYear, active && s.mYearActive]}>{year}</Text>
              <View style={[s.mBadge, active && s.mBadgeActive]}>
                <Text style={[s.mBadgeText, active && s.mBadgeTextActive]}>
                  {count > 0 ? `${count} sale${count !== 1 ? 's' : ''}` : 'no sales'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ── Week strip ─────────────────────────────────────────────────────────────────
function WeekStrip({ weeks, weekNum, monthKey, salesByWeek, onSelect }) {
  const { month } = parseMonthKey(monthKey);
  const mo = MONTH_SHORT[month];
  return (
    <View style={s.stripBlock}>
      <Text style={s.stripSectionLabel}>Week</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.stripScroll}>
        {weeks.map((w) => {
          const active = w.num === weekNum;
          const count  = salesByWeek[w.num] || 0;
          return (
            <TouchableOpacity key={w.num} onPress={() => onSelect(w.num)} activeOpacity={0.75}
              style={[s.wChip, active && s.wChipActive]}>
              <View style={s.wTopRow}>
                <Text style={[s.wLabel, active && s.wLabelActive]}>{`Week ${w.num}`}</Text>
                {w.isCurrent && (
                  <View style={[s.wCurPill, active && s.wCurPillActive]}>
                    <Text style={[s.wCurText, active && s.wCurTextActive]}>now</Text>
                  </View>
                )}
              </View>
              <Text style={[s.wRange, active && s.wRangeActive]}>{`${mo} ${w.start}–${w.end}`}</Text>
              <View style={[s.wBadge, active && s.wBadgeActive]}>
                <Text style={[s.wBadgeText, active && s.wBadgeTextActive]}>
                  {count > 0 ? `${count} sale${count !== 1 ? 's' : ''}` : 'no sales'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ── Main screen ────────────────────────────────────────────────────────────────
export default function SalesScreen() {
  const { user } = useAuth();

  // ── All data + sync state from the shared store ───────────────────────────
  // products always has the latest prices/stock from InventoryScreen — no stale reads.
  const {
    sales,
    products,
    isOnline,
    bgSyncing,
    salesCacheExpired: cacheExpired,
    salesLastSynced:   lastSynced,
    pendingSaleCount:  pendingCount,
  } = useTindaStore();

  // ── Local UI-only state (unchanged from original) ─────────────────────────
  const [firstLoad,  setFirstLoad]  = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modal,      setModal]      = useState(false);

  const [filter,           setFilter]           = useState('Today');
  const [selectedMonthKey, setSelectedMonthKey] = useState(currentMonthKey);
  const [weekNum,          setWeekNum]          = useState(getCurrentWeekOfMonth);

  // ── firstLoad: flip off once the store has data or after 600ms ───────────
  // Mirrors the same pattern used in InventoryScreen.
  useEffect(() => {
    if (!firstLoad) return;
    if (sales.length > 0 || products.length > 0) { setFirstLoad(false); return; }
    const t = setTimeout(() => setFirstLoad(false), 600);
    return () => clearTimeout(t);
  }, [sales, products, firstLoad]);

  // ── Pull-to-refresh ────────────────────────────────────────────────────────
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (user?.uid) await syncSales(user.uid);
    setRefreshing(false);
  }, [user]);

  // ── Record a sale — delegates to store ────────────────────────────────────
  // The store resolves price/cost from the latest in-memory products,
  // deducts stock immediately, and handles Firebase + offline queue.
  const handleSale = useCallback((data) => {
    if (user?.uid) recordSale(user.uid, data);
  }, [user]);

  // ── Derived — 100% identical to original ──────────────────────────────────
  const salesCountByMonth = useMemo(() => {
    const map = {};
    sales.forEach(s => {
      const key = getMonthKey(s.createdAt);
      map[key] = (map[key] || 0) + 1;
    });
    return map;
  }, [sales]);

  const availableMonths = useMemo(() => {
    const keySet = new Set(sales.map(s => getMonthKey(s.createdAt)));
    keySet.add(currentMonthKey());
    return Array.from(keySet)
      .sort((a, b) => {
        const [ay, am] = a.split('-').map(Number);
        const [by, bm] = b.split('-').map(Number);
        return by !== ay ? by - ay : bm - am;
      })
      .map(key => {
        const { month, year } = parseMonthKey(key);
        return { key, shortName: MONTH_SHORT[month], year, count: salesCountByMonth[key] || 0 };
      });
  }, [sales, salesCountByMonth]);

  const weeksForSelectedMonth = useMemo(
    () => getWeeksForMonthKey(selectedMonthKey),
    [selectedMonthKey],
  );

  const salesCountByWeek = useMemo(() => {
    const map = {};
    weeksForSelectedMonth.forEach(w => {
      map[w.num] = sales.filter(s => isInWeekOfKey(s.createdAt, selectedMonthKey, w.num)).length;
    });
    return map;
  }, [sales, weeksForSelectedMonth, selectedMonthKey]);

  const filtered = useMemo(() => {
    const sorted = [...sales].sort(
      (a, b) => new Date(toISO(b.createdAt)) - new Date(toISO(a.createdAt))
    );
    switch (filter) {
      case 'Today': return sorted.filter(s => isToday(s.createdAt));
      case 'Month': return sorted.filter(s => isInMonth(s.createdAt, selectedMonthKey));
      case 'Week':  return sorted.filter(s => isInWeekOfKey(s.createdAt, selectedMonthKey, weekNum));
      default:      return sorted;
    }
  }, [sales, filter, selectedMonthKey, weekNum]);

  const grouped = useMemo(() => {
    if (filter !== 'All') return null;
    const groups = {};
    filtered.forEach(s => {
      const key = formatFullDate(s.createdAt);
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    });
    return Object.entries(groups);
  }, [filtered, filter]);

  const cacheAgeLabel = useMemo(() => {
    if (!lastSynced) return null;
    const diff = Date.now() - lastSynced;
    const days = Math.floor(diff / 86400000);
    const hrs  = Math.floor(diff / 3600000);
    if (days >= 1) return `${days}d ago`;
    if (hrs  >= 1) return `${hrs}h ago`;
    return 'just now';
  }, [lastSynced]);

  const filterLabel = useMemo(() => {
    if (filter === 'Today') return 'Today';
    if (filter === 'Month') return monthKeyToLabel(selectedMonthKey);
    if (filter === 'Week') {
      const wk = weeksForSelectedMonth.find(w => w.num === weekNum);
      return wk
        ? `${monthKeyToLabel(selectedMonthKey)} · Week ${weekNum} (${MONTH_SHORT[parseMonthKey(selectedMonthKey).month]} ${wk.start}–${wk.end})`
        : monthKeyToLabel(selectedMonthKey);
    }
    return 'All time';
  }, [filter, selectedMonthKey, weekNum, weeksForSelectedMonth]);

  const handleFilterPress = (f) => {
    setFilter(f);
    if (f === 'Week' && selectedMonthKey === currentMonthKey()) setWeekNum(getCurrentWeekOfMonth());
  };

  const handleMonthSelect = (key) => {
    setSelectedMonthKey(key);
    const weeks = getWeeksForMonthKey(key);
    setWeekNum(key === currentMonthKey()
      ? getCurrentWeekOfMonth()
      : (weeks[weeks.length - 1]?.num ?? 1));
  };

  // ── firstLoad spinner — identical to original ─────────────────────────────
  if (firstLoad) {
    return (
      <View style={s.loadingWrap}>
        <ActivityIndicator color={G.g3} size="large" />
        <Text style={s.loadingText}>Loading sales…</Text>
      </View>
    );
  }

  // ── Render — 100% identical markup to original ────────────────────────────
  return (
    <View style={s.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[G.g3]} tintColor={G.g3} />}>

        <PageTitle title="Sales" subtitle="Record and track your transactions" />

        {/* ── Banner ── */}
        {cacheExpired ? (
          <View style={[s.offlineBanner, { borderColor: '#991B1B', backgroundColor: '#FEF2F2' }]}>
            <Ionicons name="warning-outline" size={15} color="#991B1B" />
            <Text style={[s.offlineText, { color: '#991B1B', flex: 1 }]}>
              Offline cache expired · Connect to refresh your sales history
            </Text>
          </View>
        ) : !isOnline ? (
          <View style={s.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={15} color="#92400E" />
            <Text style={s.offlineText}>
              {`Offline${cacheAgeLabel ? ` · Synced ${cacheAgeLabel}` : ''}${pendingCount > 0 ? ` · ${pendingCount} pending` : ' · Cached data'}`}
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
            <Text style={s.onlineText}>{`All synced${cacheAgeLabel ? ` · ${cacheAgeLabel}` : ''}`}</Text>
          </View>
        )}

        {/* ── Main filter tabs ── */}
        <View style={s.filterTabs}>
          {['Today', 'Week', 'Month', 'All'].map(f => (
            <TouchableOpacity key={f} onPress={() => handleFilterPress(f)}
              style={[s.filterTab, filter === f && s.filterTabActive]}>
              <Text style={[s.filterText, filter === f && s.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Month strip ── */}
        {(filter === 'Week' || filter === 'Month') && (
          <MonthStrip
            months={availableMonths}
            selectedKey={selectedMonthKey}
            onSelect={handleMonthSelect}
          />
        )}

        {/* ── Week strip ── */}
        {filter === 'Week' && (
          <WeekStrip
            weeks={weeksForSelectedMonth}
            weekNum={weekNum}
            monthKey={selectedMonthKey}
            salesByWeek={salesCountByWeek}
            onSelect={setWeekNum}
          />
        )}

        {/* ── List card ── */}
        <View style={s.listCard}>
          <View style={s.listHeader}>
            <View style={s.listHeaderLeft}>
              <View style={s.listHeaderDot} />
              <View>
                <Text style={s.listTitle}>
                  {`${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}`}
                </Text>
                <Text style={s.listSubLabel}>{filterLabel}</Text>
              </View>
            </View>
            <Text style={s.listRevenue}>
              {`₱${filtered.reduce((sum, s) => sum + (s.total || 0), 0).toFixed(2)}`}
            </Text>
          </View>

          {filtered.length === 0 ? (
            <View style={s.empty}>
              <View style={s.emptyIconWrap}>
                <Ionicons name={cacheExpired ? 'cloud-offline-outline' : 'cart-outline'} size={34} color={G.gray} />
              </View>
              <Text style={s.emptyTitle}>
                {cacheExpired ? 'Cache expired' : `No sales · ${filterLabel}`}
              </Text>
              <Text style={s.emptyText}>
                {cacheExpired ? 'Connect to reload your sales history.' : 'Tap + to record a sale!'}
              </Text>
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