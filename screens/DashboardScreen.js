import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl, Image,
} from 'react-native';

const AVATARS = {
  default:  require('./assets/img-1.png'),
  sad:      require('./assets/img-2.png'),
  congrats: require('./assets/img-3.png'),
};

import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../AuthContext';
import { s, C, G } from './styles/Dashboard.js';

// ── Category icon map (matches Inventory) ─────────────────────────────────────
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

// ── Helpers ────────────────────────────────────────────────────────────────────
const loadLocal = async (key) => {
  try { const d = await AsyncStorage.getItem(key); return d ? JSON.parse(d) : []; }
  catch { return []; }
};

const toDate = (val) => {
  if (!val) return new Date(NaN);
  if (val?.toDate) return val.toDate();           // Firestore Timestamp
  if (val?.seconds) return new Date(val.seconds * 1000); // plain {seconds, nanoseconds}
  return new Date(val);                            // ISO string / number fallback
};


const isToday    = (val) => toDate(val).toDateString() === new Date().toDateString();
const isThisWeek = (val) => (new Date() - toDate(val)) / 86400000 <= 7;
const formatTime = (val) =>
  toDate(val).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
// ── Time-based greeting ────────────────────────────────────────────────────────
const TIME_SLOTS = [
  { range: [0,  4],  greeting: (n) => `Still up, ${n}?`,       saleTip: 'Late-night restocking mode activated.'           },
  { range: [4,  6],  greeting: (n) => `Early bird, ${n}!`,     saleTip: 'First sales of the day hit different.'          },
  { range: [6,  9],  greeting: (n) => `Good morning, ${n}!`,   saleTip: 'Morning rush — stock your bestsellers up front.' },
  { range: [9,  11], greeting: (n) => `Good morning, ${n}!`,   saleTip: 'Steady flow time. Keep the counters clean.'      },
  { range: [11, 13], greeting: (n) => `Almost lunch, ${n}!`,   saleTip: 'Peak hour soon! Snacks & drinks move fast.'     },
  { range: [13, 15], greeting: (n) => `Good afternoon, ${n}!`, saleTip: 'Good time to recount inventory.'                 },
  { range: [15, 17], greeting: (n) => `Golden hour glow, ${n}!`, saleTip: 'After-school crowd coming! Top up the snacks.' },
  { range: [17, 19], greeting: (n) => `Good evening, ${n}!`,     saleTip: 'Commuters stopping by, essentials sell fast.'   },
  { range: [19, 21], greeting: (n) => `Good evening, ${n}!`,     saleTip: 'Ulam & canned goods peak now!'                   },
  { range: [21, 23], greeting: (n) => `Winding down, ${n}?`,    saleTip: "Great time to tally today's sales."              },
  { range: [23, 24], greeting: (n) => `Almost midnight, ${n}!`,  saleTip: 'Log everything before you close up.'             },
];

const getTimeSlot  = ()     => { const h = new Date().getHours(); return TIME_SLOTS.find(({ range }) => h >= range[0] && h < range[1]) || TIME_SLOTS[0]; };
const greeting     = (name) => getTimeSlot().greeting(name);
const saleTip      = ()     => getTimeSlot().saleTip;

// ── Formatters ─────────────────────────────────────────────────────────────────
const fmt = (n) => {
  if (n >= 1_000_000) return `₱${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `₱${(n / 1_000).toFixed(1)}k`;
  return `₱${n.toFixed(2)}`;
};
const marginPct = (profit, revenue) =>
  revenue > 0 ? `${((profit / revenue) * 100).toFixed(1)}%` : '0%';
// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, warn }) {
  return (
    <View style={s.statCard}>
      <LinearGradient
        colors={warn ? [C.g1, '#991B1B'] : G.stat}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <View style={s.statInner}>
          <Ionicons name={icon} size={20} color={warn ? '#FCA5A5' : C.g5} style={s.statIcon} />
          <Text style={s.statLabel}>{label}</Text>
          <Text style={s.statValue}>{value}</Text>
          {sub ? <Text style={s.statSub}>{sub}</Text> : null}
        </View>
      </LinearGradient>
    </View>
  );
}

// ── Product Icon (supplier logo or category icon) ─────────────────────────────
function ProductIcon({ item, size = 22, color }) {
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
    <Ionicons
      name={getCategoryIcon(item)}
      size={size}
      color={color || C.g3}
    />
  );
}

// ── Main ───────────────────────────────────────────────────────────────────────
export default function DashboardScreen({ onNavigate }) {
  const { user } = useAuth();
  const [sales, setSales]           = useState([]);
  const [products, setProducts]     = useState([]);
  const [suppliers, setSuppliers]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const firstName = useMemo(() =>
    (user?.displayName || user?.email || 'Tindero').split(' ')[0].split('@')[0],
    [user]
  );

  const loadData = useCallback(async () => {
    const [s_, p, sup] = await Promise.all([
      loadLocal(`tindahero_sales_${user.uid}`),
      loadLocal(`tindahero_products_${user.uid}`),
      loadLocal(`tindahero_suppliers_${user.uid}`),
    ]);
    setSales(s_); setProducts(p); setSuppliers(sup);
    setLoading(false);
  }, [user]);

  useEffect(() => { if (user) loadData(); }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // ── Derived ─────────────────────────────────────────────────────────────────
  const todaySales   = useMemo(() => sales.filter(s_ => isToday(s_.createdAt)),    [sales]);
  const weekSales    = useMemo(() => sales.filter(s_ => isThisWeek(s_.createdAt)), [sales]);
  const recentSales  = useMemo(() =>
    [...sales].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [sales]);

  const todayRevenue = useMemo(() => todaySales.reduce((t, s_) => t + (s_.total  || 0), 0), [todaySales]);
  const todayProfit  = useMemo(() => todaySales.reduce((t, s_) => t + (s_.profit || 0), 0), [todaySales]);
  const weekRevenue  = useMemo(() => weekSales.reduce((t, s_)  => t + (s_.total  || 0), 0), [weekSales]);
  const allRevenue   = useMemo(() => sales.reduce((t, s_)      => t + (s_.total  || 0), 0), [sales]);

  const outOfStock     = useMemo(() => products.filter(p => (p.stock || 0) <= 0),                                   [products]);
  const lowStock       = useMemo(() => products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) <= (p.low || 5)), [products]);
  const inStockCount   = useMemo(() => products.filter(p => (p.stock || 0) > (p.low || 5)).length,                  [products]);
  const inventoryValue = useMemo(() => products.reduce((t, p) => t + ((p.stock || 0) * (p.price || 0)), 0),         [products]);
  const activeSup      = useMemo(() => suppliers.filter(s_ => s_.status === 'Active').length,                        [suppliers]);

  const bestSeller = useMemo(() => {
    const map = {};
    todaySales.forEach(s_ => {
      if (!map[s_.productName]) {
        map[s_.productName] = {
          name:         s_.productName,
          categoryIcon: s_.categoryIcon || null,
          category:     s_.category     || null,
          supplierLogo: s_.supplierLogo || null,
          qty:          0,
          revenue:      0,
        };
      }
      map[s_.productName].qty     += s_.qty   || 0;
      map[s_.productName].revenue += s_.total || 0;
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue)[0] || null;
  }, [todaySales]);

  const avatar = useMemo(() => {
    if (outOfStock.length > 0 || todaySales.length === 0) return AVATARS.sad;
    if (todaySales.length >= 5 || todayRevenue >= 500)    return AVATARS.congrats;
    return AVATARS.default;
  }, [outOfStock, todaySales, todayRevenue]);

  if (loading) {
    return (
      <View style={s.loadWrap}>
        <ActivityIndicator color={C.g5} size="large" />
        <Text style={s.loadText}>Loading…</Text>
      </View>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={s.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
          colors={[C.g4]} tintColor={C.white} />
      }>

     {/* ── Greeting ── */}
    <View style={s.greeting}>
      <View>
    <Text style={s.greetSub}>{greeting(firstName)}</Text>
        <Text style={[s.greetSub, { opacity: 0.6, marginTop: 2, fontSize: 11 }]}>
          {saleTip()}
        </Text>
      </View>
      <View style={s.datePill}>
        <Text style={s.dateText}>
          {new Date().toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}
        </Text>
      </View>
    </View>

      {/* ── Hero card ── */}
      <View style={s.hero}>
        <LinearGradient colors={[C.g3, C.g2, C.g2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <View style={s.heroInner}>
            <View style={{ flex: 1 }}>
              <Text style={s.heroLabel}>Today's Revenue</Text>
              <Text style={s.heroValue}>{fmt(todayRevenue)}</Text>
              <View style={s.heroBadge}>
                <Ionicons name="trending-up-outline" size={13} color={C.white} />
                <Text style={s.heroBadgeText}>
                  {`${fmt(todayProfit)} profit · ${todaySales.length} sales`}
                </Text>
              </View>
            </View>
            <Image source={avatar} style={s.heroAvatar} />
          </View>
        </LinearGradient>
      </View>

      {/* ── Stat rows ── */}
      <View style={s.statRow}>
        <StatCard icon="calendar-outline" label="This Week"  value={fmt(weekRevenue)}                       sub={`${weekSales.length} orders`} />
        <StatCard icon="cube-outline"     label="Inventory"  value={`${inStockCount}/${products.length}`}   sub="in stock" warn={outOfStock.length > 0} />
      </View>
      <View style={s.statRow}>
        <StatCard icon="pricetag-outline" label="Stock Value" value={fmt(inventoryValue)} sub="selling price" />
        <StatCard icon="person-outline"   label="Suppliers"   value={`${activeSup}`}      sub={`of ${suppliers.length} active`} />
      </View>

      {/* ── White cards body ── */}
      <View style={s.body}>

        {/* Margin inline card */}
        <View style={s.inlineCard}>
          <LinearGradient colors={G.badge} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <View style={s.inlineInner}>
              <View style={s.inlineLeft}>
                <Ionicons name="analytics-outline" size={20} color={C.white} />
                <Text style={s.inlineLabel}>Today's Margin</Text>
              </View>
              <Text style={s.inlineValue}>{marginPct(todayProfit, todayRevenue)}</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Stock alerts */}
        {(outOfStock.length > 0 || lowStock.length > 0) && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Text style={s.cardTitle}>Stock Alerts</Text>
            </View>
            {outOfStock.length > 0 && (
              <View style={[s.alert, { backgroundColor: C.redBg }]}>
                <Ionicons name="close-circle" size={18} color={C.red} style={{ marginTop: 1 }} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.alertText, { color: C.red }]}>
                    {`${outOfStock.length} out of stock`}
                  </Text>
                  <Text style={[s.alertSub, { color: C.red, opacity: 0.7 }]}>
                    {`${outOfStock.slice(0, 3).map(p => p.name).join(', ')}${outOfStock.length > 3 ? '…' : ''}`}
                  </Text>
                </View>
              </View>
            )}
            {lowStock.length > 0 && (
              <View style={[s.alert, { backgroundColor: C.g7 }]}>
                <Ionicons name="alert-circle" size={18} color={C.g3} style={{ marginTop: 1 }} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.alertText, { color: C.g2 }]}>
                    {`${lowStock.length} running low`}
                  </Text>
                  <Text style={[s.alertSub, { color: C.g3 }]}>
                    {`${lowStock.slice(0, 3).map(p => `${p.name} (${p.stock})`).join(', ')}${lowStock.length > 3 ? '…' : ''}`}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Best seller */}
        {bestSeller && (
          <View style={s.bestCard}>
            <LinearGradient colors={G.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <View style={s.bestInner}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Ionicons name="star" size={14} color={C.g3} />
                    <Text style={s.bestTag}>Best Seller Today</Text>
                  </View>
                  <Text style={s.bestName}>{bestSeller.name}</Text>
                  <Text style={s.bestMeta}>
                    {`${bestSeller.qty} units · ${fmt(bestSeller.revenue)}`}
                  </Text>
                </View>
                {/* Large category icon as the "hero" visual */}
                <View style={s.bestIconWrap}>
                  <ProductIcon item={bestSeller} size={38} color={C.g3} />
                </View>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Recent sales */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Text style={s.cardTitle}>Recent Sales</Text>
          </View>
          {recentSales.length === 0 ? (
            <View style={s.empty}>
              <Ionicons name="cart-outline" size={32} color={C.g6} />
              <Text style={s.emptyText}>No sales yet</Text>
            </View>
          ) : (
            recentSales.map((sale, i) => (
              <View key={sale.id || i}>
                <View style={s.saleRow}>
                  <View style={s.saleEmoji}>
                    <ProductIcon item={sale} size={18} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.saleName} numberOfLines={1}>{sale.productName}</Text>
                    <Text style={s.saleMeta}>
                    {`${sale.qty}x · ${sale.payment} · ${isToday(sale.createdAt)
                      ? formatTime(sale.createdAt)
                      : toDate(sale.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}`}
                    </Text>
                  </View>
                  <Text style={s.saleTotal}>{`₱${(sale.total || 0).toFixed(2)}`}</Text>
                </View>
                {i < recentSales.length - 1 && <View style={s.sep} />}
              </View>
            ))
          )}
        </View>

        {/* Low stock */}
        {lowStock.length > 0 && (
          <View style={s.card}>
            <View style={s.cardHeader}>
              <Text style={s.cardTitle}>Low Stock</Text>
            </View>
            {lowStock.slice(0, 5).map((p, i) => {
              const ratio  = Math.min(((p.stock || 0) / ((p.low || 5) * 3)) * 100, 100);
              const isCrit = (p.stock || 0) <= 2;
              return (
                <View key={p.id || i}>
                  <View style={s.stockRow}>
                    <View style={s.stockEmoji}>
                      <ProductIcon item={p} size={16} color={isCrit ? C.red : C.g3} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.stockName} numberOfLines={1}>{p.name}</Text>
                      <View style={s.stockBar}>
                        <View style={[s.stockFill, {
                          width: `${ratio}%`,
                          backgroundColor: isCrit ? C.red : C.g3,
                        }]} />
                      </View>
                    </View>
                    <Text style={[s.stockQty, { color: isCrit ? C.red : C.g2 }]}>
                      {`${p.stock} left`}
                    </Text>
                  </View>
                  {i < Math.min(lowStock.length, 5) - 1 && <View style={s.sep} />}
                </View>
              );
            })}
          </View>
        )}

        {/* Footer */}
        <View style={s.footer}>
          <LinearGradient colors={G.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <View style={s.footerInner}>
              {[
                { label: 'Sales',     value: sales.length     },
                { label: 'Products',  value: products.length  },
                { label: 'Suppliers', value: suppliers.length },
                { label: 'All-time',  value: fmt(allRevenue)  },
              ].map((item, i, arr) => (
                <React.Fragment key={item.label}>
                  <View style={s.footerItem}>
                    <Text style={s.footerVal}>{item.value}</Text>
                    <Text style={s.footerLbl}>{item.label}</Text>
                  </View>
                  {i < arr.length - 1 && <View style={s.footerDiv} />}
                </React.Fragment>
              ))}
            </View>
          </LinearGradient>
        </View>

        <View style={{ height: 16 }} />
      </View>
    </ScrollView>
  );
}