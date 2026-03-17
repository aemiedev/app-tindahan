import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../AuthContext';
import { COLORS, FONTS } from '../theme';
import { s, sp } from './styles/Dashboard.js';

// ── Storage helpers ────────────────────────────────────────────────────────────
const loadLocal = async (key) => {
  try {
    const d = await AsyncStorage.getItem(key);
    return d ? JSON.parse(d) : [];
  } catch { return []; }
};

// ── Date helpers ───────────────────────────────────────────────────────────────
const isToday = (iso) => {
  const d = new Date(iso), now = new Date();
  return d.toDateString() === now.toDateString();
};
const isThisWeek = (iso) => {
  const d = new Date(iso), now = new Date();
  return (now - d) / (1000 * 60 * 60 * 24) <= 7;
};
const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};
const fmt = (n) => {
  if (n >= 1000000) return `₱${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000)    return `₱${(n / 1000).toFixed(1)}k`;
  return `₱${n.toFixed(2)}`;
};

// ── Mini sparkline ─────────────────────────────────────────────────────────────
function Sparkline({ data, color = COLORS.white }) {
  const max = Math.max(...data, 1);
  return (
    <View style={sp.wrap}>
      {data.map((v, i) => (
        <View key={i} style={sp.col}>
          <View style={[sp.bar, {
            height: Math.max((v / max) * 28, v > 0 ? 3 : 1),
            backgroundColor: color,
            opacity: i === data.length - 1 ? 1 : 0.4,
          }]} />
        </View>
      ))}
    </View>
  );
}

// ── Stat card ──────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, iconName, bg, textColor = COLORS.white, sparkData }) {
  return (
    <View style={[s.statCard, { backgroundColor: bg }]}>
      <View style={s.statTop}>
        <Ionicons name={iconName} size={16} color={textColor} style={{ opacity: 0.85 }} />
        <Text style={[s.statLabel, { color: textColor, opacity: 0.85 }]}>{label}</Text>
      </View>
      <Text style={[s.statValue, { color: textColor }]}>{value}</Text>
      {sub ? <Text style={[s.statSub, { color: textColor, opacity: 0.7 }]}>{sub}</Text> : null}
      {sparkData && <Sparkline data={sparkData} color={textColor} />}
    </View>
  );
}

// ── Alert row ──────────────────────────────────────────────────────────────────
function AlertRow({ iconName, title, sub, bg, textColor, borderColor }) {
  return (
    <View style={[s.alertRow, { backgroundColor: bg, borderLeftColor: borderColor }]}>
      <Ionicons name={iconName} size={18} color={textColor} style={{ marginTop: 1, flexShrink: 0 }} />
      <View style={{ flex: 1 }}>
        <Text style={[s.alertTitle, { color: textColor }]}>{title}</Text>
        {sub ? <Text style={[s.alertSub, { color: textColor, opacity: 0.75 }]}>{sub}</Text> : null}
      </View>
    </View>
  );
}

// ── Section header ─────────────────────────────────────────────────────────────
function SectionRow({ iconName, title, onSeeAll }) {
  return (
    <View style={s.sectionRow}>
      <View style={s.sectionLeft}>
        <Ionicons name={iconName} size={16} color={COLORS.gray700} />
        <Text style={s.sectionTitle}>{title}</Text>
      </View>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={s.seeAll}>See all →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────────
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
    setSales(s_);
    setProducts(p);
    setSuppliers(sup);
    setLoading(false);
  }, [user]);

  useEffect(() => { if (user) loadData(); }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // ── Computed stats ───────────────────────────────────────────────────────
  const todaySales  = useMemo(() => sales.filter(s_ => isToday(s_.createdAt)),    [sales]);
  const weekSales   = useMemo(() => sales.filter(s_ => isThisWeek(s_.createdAt)), [sales]);
  const recentSales = useMemo(() =>
    [...sales].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [sales]);

  const todayRevenue  = useMemo(() => todaySales.reduce((sum, s_) => sum + (s_.total  || 0), 0), [todaySales]);
  const todayProfit   = useMemo(() => todaySales.reduce((sum, s_) => sum + (s_.profit || 0), 0), [todaySales]);
  const weekRevenue   = useMemo(() => weekSales.reduce((sum, s_)  => sum + (s_.total  || 0), 0), [weekSales]);

  const sparkline = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return sales
        .filter(s_ => new Date(s_.createdAt).toDateString() === d.toDateString())
        .reduce((sum, s_) => sum + (s_.total || 0), 0);
    }), [sales]);

  const outOfStock      = useMemo(() => products.filter(p => (p.stock || 0) <= 0), [products]);
  const lowStock        = useMemo(() => products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) <= (p.low || 5)), [products]);
  const totalProducts   = products.length;
  const inStockCount    = useMemo(() => products.filter(p => (p.stock || 0) > (p.low || 5)).length, [products]);
  const inventoryValue  = useMemo(() => products.reduce((sum, p) => sum + ((p.stock || 0) * (p.price || 0)), 0), [products]);
  const activeSuppliers = useMemo(() => suppliers.filter(s_ => s_.status === 'Active').length, [suppliers]);

  const bestSeller = useMemo(() => {
    const map = {};
    todaySales.forEach(s_ => {
      if (!map[s_.productName]) map[s_.productName] = { name: s_.productName, emoji: s_.emoji || '📦', qty: 0, revenue: 0 };
      map[s_.productName].qty     += s_.qty   || 0;
      map[s_.productName].revenue += s_.total || 0;
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue)[0] || null;
  }, [todaySales]);

  if (loading) {
    return (
      <View style={s.loadingWrap}>
        <ActivityIndicator color={COLORS.primary} size="large" />
        <Text style={s.loadingText}>Loading dashboard…</Text>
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

        {/* Greeting */}
        <View style={s.greeting}>
          <View>
            <Text style={s.greetSub}>{getGreeting()},</Text>
            <Text style={s.greetName}>{firstName}! 👋</Text>
          </View>
          <View style={s.dateBadge}>
            <Ionicons name="calendar-outline" size={12} color={COLORS.gray500} />
            <Text style={s.dateText}>
              {new Date().toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}
            </Text>
          </View>
        </View>

        {/* Hero card */}
        <View style={s.heroCard}>
          <View style={s.heroLeft}>
            <Text style={s.heroLabel}>Today's Revenue</Text>
            <Text style={s.heroValue}>{fmt(todayRevenue)}</Text>
            <View style={s.heroBadge}>
              <Ionicons name="trending-up-outline" size={12} color={COLORS.white} />
              <Text style={s.heroBadgeText}>
                ₱{todayProfit.toFixed(2)} profit · {todaySales.length} sales
              </Text>
            </View>
          </View>
          <View style={s.heroRight}>
            <Sparkline data={sparkline} color="rgba(255,255,255,0.9)" />
            <Text style={s.heroSparkLabel}>7-day trend</Text>
          </View>
        </View>

        {/* Stat cards */}
        <View style={s.statsGrid}>
          <StatCard label="This Week"  value={fmt(weekRevenue)}              sub={`${weekSales.length} transactions`} iconName="calendar-outline" bg="#8B5CF6" />
          <StatCard label="Inventory"  value={`${inStockCount}/${totalProducts}`} sub="in stock" iconName="cube-outline" bg={outOfStock.length > 0 ? COLORS.rose : COLORS.emerald} />
        </View>
        <View style={s.statsGrid}>
          <StatCard label="Stock Value" value={fmt(inventoryValue)}          sub="at selling price"                   iconName="pricetag-outline" bg="#F59E0B" />
          <StatCard label="Suppliers"   value={`${activeSuppliers}`}         sub={`of ${suppliers.length} active`}    iconName="car-outline"      bg="#06B6D4" />
        </View>

        {/* Alerts */}
        {(outOfStock.length > 0 || lowStock.length > 0) && (
          <View style={s.card}>
            <SectionRow iconName="warning-outline" title="Stock Alerts" />
            {outOfStock.length > 0 && (
              <AlertRow
                iconName="close-circle"
                title={`${outOfStock.length} product${outOfStock.length > 1 ? 's' : ''} out of stock`}
                sub={outOfStock.slice(0, 3).map(p => p.name).join(', ') + (outOfStock.length > 3 ? '…' : '')}
                bg="#FFF1F2" borderColor={COLORS.rose} textColor="#9F1239"
              />
            )}
            {lowStock.length > 0 && (
              <AlertRow
                iconName="alert-circle"
                title={`${lowStock.length} product${lowStock.length > 1 ? 's' : ''} running low`}
                sub={lowStock.slice(0, 3).map(p => `${p.name} (${p.stock} left)`).join(', ') + (lowStock.length > 3 ? '…' : '')}
                bg="#FFFBEB" borderColor="#F59E0B" textColor="#92400E"
              />
            )}
          </View>
        )}

        {/* Best seller */}
        {bestSeller && (
          <View style={s.bestSellerCard}>
            <View style={s.bestSellerLeft}>
              <View style={s.bestSellerBadgeRow}>
                <Ionicons name="star" size={12} color="#92400E" />
                <Text style={s.bestSellerBadge}> Today's Best Seller</Text>
              </View>
              <Text style={s.bestSellerName}>{bestSeller.name}</Text>
              <Text style={s.bestSellerMeta}>{bestSeller.qty} units · {fmt(bestSeller.revenue)}</Text>
            </View>
            <Text style={{ fontSize: 44 }}>{bestSeller.emoji}</Text>
          </View>
        )}

        {/* Recent sales */}
        <View style={s.card}>
          <SectionRow iconName="receipt-outline" title="Recent Sales" />
          {recentSales.length === 0 ? (
            <View style={s.emptyRow}>
              <Ionicons name="cart-outline" size={36} color={COLORS.gray300} />
              <Text style={s.emptyText}>No sales recorded yet</Text>
            </View>
          ) : (
            recentSales.map((sale, i) => (
              <View key={sale.id || i} style={[s.saleRow, i < recentSales.length - 1 && s.saleRowBorder]}>
                <View style={s.saleIconWrap}>
                  <Text style={{ fontSize: 18 }}>{sale.emoji || '📦'}</Text>
                </View>
                <View style={s.saleInfo}>
                  <Text style={s.saleName} numberOfLines={1}>{sale.productName}</Text>
                  <Text style={s.saleMeta}>
                    {sale.qty}x · {sale.payment} · {isToday(sale.createdAt)
                      ? formatTime(sale.createdAt)
                      : new Date(sale.createdAt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}
                  </Text>
                </View>
                <Text style={s.saleTotal}>₱{(sale.total || 0).toFixed(2)}</Text>
              </View>
            ))
          )}
        </View>

        {/* Low stock */}
        {lowStock.length > 0 && (
          <View style={s.card}>
            <SectionRow iconName="cube-outline" title="Low Stock Items" />
            {lowStock.slice(0, 4).map((p, i) => (
              <View key={p.id || i} style={[s.stockRow, i < Math.min(lowStock.length, 4) - 1 && s.saleRowBorder]}>
                <Text style={{ fontSize: 20 }}>{p.emoji || '📦'}</Text>
                <View style={s.stockInfo}>
                  <Text style={s.stockName} numberOfLines={1}>{p.name}</Text>
                  <View style={s.stockBarBg}>
                    <View style={[s.stockBar, {
                      width: `${Math.min(((p.stock || 0) / ((p.low || 5) * 3)) * 100, 100)}%`,
                      backgroundColor: (p.stock || 0) <= 0 ? COLORS.rose : COLORS.primary,
                    }]} />
                  </View>
                </View>
                <Text style={[s.stockQty, { color: (p.stock || 0) <= 2 ? COLORS.rose : '#92400E' }]}>
                  {p.stock} left
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Summary footer */}
        <View style={s.summaryFooter}>
          {[
            { icon: 'receipt-outline',    value: sales.length,     label: 'Total Sales' },
            { icon: 'cube-outline',        value: totalProducts,    label: 'Products'    },
            { icon: 'car-outline',         value: suppliers.length, label: 'Suppliers'   },
            { icon: 'trending-up-outline', value: fmt(sales.reduce((sum, s_) => sum + (s_.total || 0), 0)), label: 'All-time' },
          ].map((item, i, arr) => (
            <React.Fragment key={item.label}>
              <View style={s.summaryItem}>
                <Ionicons name={item.icon} size={14} color={COLORS.gray400} style={{ marginBottom: 3 }} />
                <Text style={s.summaryVal}>{item.value}</Text>
                <Text style={s.summaryLbl}>{item.label}</Text>
              </View>
              {i < arr.length - 1 && <View style={s.summaryDivider} />}
            </React.Fragment>
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}