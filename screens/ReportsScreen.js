import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, RefreshControl, Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../AuthContext';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';
import { PageTitle } from '../components/ui';

const { width: SCREEN_W } = Dimensions.get('window');

// ── Storage helpers ────────────────────────────────────────────────────────────
const loadLocal = async (key) => {
  try {
    const d = await AsyncStorage.getItem(key);
    return d ? JSON.parse(d) : [];
  } catch { return []; }
};

// ── Date helpers ───────────────────────────────────────────────────────────────
const startOf = (period) => {
  const now = new Date();
  switch (period) {
    case 'Today':
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    case 'Week': {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      d.setHours(0, 0, 0, 0);
      return d;
    }
    case 'Month':
      return new Date(now.getFullYear(), now.getMonth(), 1);
    case 'Year':
      return new Date(now.getFullYear(), 0, 1);
    default:
      return new Date(0);
  }
};

const inPeriod = (iso, period) => new Date(iso) >= startOf(period);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ── Mini bar chart ─────────────────────────────────────────────────────────────
function BarChart({ data, valuePrefix = '₱', color = COLORS.primary }) {
  const max = Math.max(...data.map(d => d.value), 1);
  const BAR_H = 80;

  return (
    <View style={bc.wrap}>
      {data.map((d, i) => (
        <View key={i} style={bc.col}>
          <Text style={bc.value}>
            {d.value > 0 ? `${valuePrefix}${d.value >= 1000 ? (d.value/1000).toFixed(1)+'k' : d.value.toFixed(0)}` : ''}
          </Text>
          <View style={[bc.barBg, { height: BAR_H }]}>
            <View style={[
              bc.bar,
              {
                height: Math.max((d.value / max) * BAR_H, d.value > 0 ? 4 : 0),
                backgroundColor: d.highlight ? COLORS.primary : color,
                opacity: d.highlight ? 1 : 0.45,
              }
            ]} />
          </View>
          <Text style={bc.label}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}

// ── Stat card ──────────────────────────────────────────────────────────────────
function StatCard({ emoji, label, value, sub, color = COLORS.gray900 }) {
  return (
    <View style={st.card}>
      <Text style={st.emoji}>{emoji}</Text>
      <Text style={[st.value, { color }]}>{value}</Text>
      <Text style={st.label}>{label}</Text>
      {sub ? <Text style={st.sub}>{sub}</Text> : null}
    </View>
  );
}

// ── Section header ─────────────────────────────────────────────────────────────
function SectionHeader({ title, sub }) {
  return (
    <View style={s.sectionHeader}>
      <Text style={s.sectionTitle}>{title}</Text>
      {sub ? <Text style={s.sectionSub}>{sub}</Text> : null}
    </View>
  );
}

// ── Main Reports Screen ────────────────────────────────────────────────────────
export default function ReportsScreen() {
  const { user } = useAuth();
  const [sales, setSales]         = useState([]);
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod]       = useState('Week');

  const PERIODS = ['Today', 'Week', 'Month', 'Year'];

  // ── Load data ──────────────────────────────────────────────────────────────
  const loadData = async () => {
    const [s, p] = await Promise.all([
      loadLocal(`tindahero_sales_${user.uid}`),
      loadLocal(`tindahero_products_${user.uid}`),
    ]);
    setSales(s);
    setProducts(p);
    setLoading(false);
  };

  useEffect(() => { if (user) loadData(); }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // ── Filtered sales for selected period ────────────────────────────────────
  const filtered = useMemo(() =>
    sales.filter(s => inPeriod(s.createdAt, period)),
    [sales, period]
  );

  // ── Summary stats ──────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const revenue     = filtered.reduce((sum, s) => sum + (s.total  || 0), 0);
    const profit      = filtered.reduce((sum, s) => sum + (s.profit || 0), 0);
    const txCount     = filtered.length;
    const avgSale     = txCount > 0 ? revenue / txCount : 0;
    const margin      = revenue > 0 ? (profit / revenue) * 100 : 0;

    // Compare with previous period
    const prevStart = (() => {
      const now  = new Date();
      const curr = startOf(period);
      const diff = now - curr;
      return new Date(curr - diff);
    })();
    const prevSales   = sales.filter(s => {
      const d = new Date(s.createdAt);
      return d >= prevStart && d < startOf(period);
    });
    const prevRevenue = prevSales.reduce((sum, s) => sum + (s.total || 0), 0);
    const revChange   = prevRevenue > 0
      ? ((revenue - prevRevenue) / prevRevenue) * 100
      : null;

    return { revenue, profit, txCount, avgSale, margin, revChange };
  }, [filtered, sales, period]);

  // ── Chart data ─────────────────────────────────────────────────────────────
  const chartData = useMemo(() => {
    if (period === 'Today') {
      // Hourly breakdown — 8 AM to 8 PM
      const hours = Array.from({ length: 7 }, (_, i) => {
        const h = 8 + i * 2;
        const label = h < 12 ? `${h}AM` : h === 12 ? '12PM' : `${h-12}PM`;
        const value = filtered
          .filter(s => {
            const hr = new Date(s.createdAt).getHours();
            return hr >= h && hr < h + 2;
          })
          .reduce((sum, s) => sum + (s.total || 0), 0);
        return { label, value, highlight: new Date().getHours() >= h && new Date().getHours() < h + 2 };
      });
      return hours;
    }

    if (period === 'Week') {
      // Last 7 days
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const dayLabel = DAYS[d.getDay()];
        const isToday  = i === 6;
        const value = filtered
          .filter(s => new Date(s.createdAt).toDateString() === d.toDateString())
          .reduce((sum, s) => sum + (s.total || 0), 0);
        return { label: dayLabel, value, highlight: isToday };
      });
    }

    if (period === 'Month') {
      // 4 weeks of current month
      const now   = new Date();
      const weeks = [
        { label: 'Wk 1', start: 1,  end: 7  },
        { label: 'Wk 2', start: 8,  end: 14 },
        { label: 'Wk 3', start: 15, end: 21 },
        { label: 'Wk 4', start: 22, end: 31 },
      ];
      return weeks.map(w => {
        const value = filtered
          .filter(s => {
            const d   = new Date(s.createdAt);
            const day = d.getDate();
            return d.getMonth() === now.getMonth() && day >= w.start && day <= w.end;
          })
          .reduce((sum, s) => sum + (s.total || 0), 0);
        const currWeek = Math.ceil(now.getDate() / 7);
        return { label: w.label, value, highlight: currWeek === weeks.indexOf(w) + 1 };
      });
    }

    // Year — monthly breakdown
    return Array.from({ length: 12 }, (_, i) => {
      const value = filtered
        .filter(s => new Date(s.createdAt).getMonth() === i)
        .reduce((sum, s) => sum + (s.total || 0), 0);
      return {
        label: MONTHS[i],
        value,
        highlight: new Date().getMonth() === i,
      };
    });
  }, [filtered, period]);

  // ── Top products ───────────────────────────────────────────────────────────
  const topProducts = useMemo(() => {
    const map = {};
    filtered.forEach(s => {
      if (!map[s.productName]) {
        map[s.productName] = { name: s.productName, emoji: s.emoji || '📦', qty: 0, revenue: 0, profit: 0 };
      }
      map[s.productName].qty     += s.qty     || 0;
      map[s.productName].revenue += s.total   || 0;
      map[s.productName].profit  += s.profit  || 0;
    });
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filtered]);

  // ── Category breakdown ─────────────────────────────────────────────────────
  const categoryBreakdown = useMemo(() => {
    const map = {};
    filtered.forEach(s => {
      const cat = s.category || 'Others';
      if (!map[cat]) map[cat] = { category: cat, revenue: 0, count: 0 };
      map[cat].revenue += s.total || 0;
      map[cat].count   += 1;
    });
    const total = Object.values(map).reduce((sum, c) => sum + c.revenue, 0);
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .map(c => ({ ...c, pct: total > 0 ? (c.revenue / total) * 100 : 0 }));
  }, [filtered]);

  // ── Payment breakdown ──────────────────────────────────────────────────────
  const paymentBreakdown = useMemo(() => {
    const map = {};
    filtered.forEach(s => {
      const pm = s.payment || 'Cash';
      if (!map[pm]) map[pm] = { method: pm, total: 0, count: 0 };
      map[pm].total += s.total || 0;
      map[pm].count += 1;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filtered]);

  // ── Inventory health ───────────────────────────────────────────────────────
  const inventoryHealth = useMemo(() => {
    const inStock  = products.filter(p => (p.stock || 0) > (p.low || 5)).length;
    const lowStock = products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) <= (p.low || 5)).length;
    const outStock = products.filter(p => (p.stock || 0) <= 0).length;
    const totalVal = products.reduce((sum, p) => sum + ((p.stock || 0) * (p.cost || p.price || 0)), 0);
    return { inStock, lowStock, outStock, totalVal, total: products.length };
  }, [products]);

  // ── Format helpers ─────────────────────────────────────────────────────────
  const fmt = (n) => {
    if (n >= 1000000) return `₱${(n/1000000).toFixed(1)}M`;
    if (n >= 1000)    return `₱${(n/1000).toFixed(1)}k`;
    return `₱${n.toFixed(2)}`;
  };

  const fmtChange = (pct) => {
    if (pct === null) return null;
    const sign = pct >= 0 ? '+' : '';
    return `${sign}${pct.toFixed(1)}% vs prev period`;
  };

  // ── Category colors ────────────────────────────────────────────────────────
  const CAT_COLORS = [
    COLORS.primary, COLORS.emerald, '#8B5CF6', '#F59E0B',
    '#EC4899', '#06B6D4', '#84CC16',
  ];

  // ── Render ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={s.loadingWrap}>
        <ActivityIndicator color={COLORS.primary} size="large" />
        <Text style={s.loadingText}>Loading reports…</Text>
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

        <PageTitle title="Reports" subtitle="Your store's performance overview" />

        {/* Period selector */}
        <View style={s.periodTabs}>
          {PERIODS.map(p => (
            <TouchableOpacity key={p} onPress={() => setPeriod(p)}
              style={[s.periodTab, period === p && s.periodTabActive]}>
              <Text style={[s.periodText, period === p && s.periodTextActive]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* No data state */}
        {filtered.length === 0 && (
          <View style={s.noDataCard}>
            <Text style={s.noDataEmoji}>📊</Text>
            <Text style={s.noDataTitle}>No sales data for {period.toLowerCase()}</Text>
            <Text style={s.noDataText}>Record sales to see your reports here.</Text>
          </View>
        )}

        {filtered.length > 0 && (
          <>
            {/* ── Revenue highlight card ── */}
            <View style={s.revenueCard}>
              <Text style={s.revenueLabel}>Total Revenue</Text>
              <Text style={s.revenueValue}>{fmt(stats.revenue)}</Text>
              {fmtChange(stats.revChange) && (
                <View style={[s.changeBadge, { backgroundColor: stats.revChange >= 0 ? '#D1FAE5' : '#FEE2E2' }]}>
                  <Text style={[s.changeText, { color: stats.revChange >= 0 ? '#065F46' : '#9F1239' }]}>
                    {stats.revChange >= 0 ? '📈' : '📉'} {fmtChange(stats.revChange)}
                  </Text>
                </View>
              )}
              <View style={s.revenueRow}>
                <View style={s.revenueItem}>
                  <Text style={s.revenueItemVal}>{fmt(stats.profit)}</Text>
                  <Text style={s.revenueItemLabel}>Profit</Text>
                </View>
                <View style={s.revenueDivider} />
                <View style={s.revenueItem}>
                  <Text style={s.revenueItemVal}>{stats.margin.toFixed(1)}%</Text>
                  <Text style={s.revenueItemLabel}>Margin</Text>
                </View>
                <View style={s.revenueDivider} />
                <View style={s.revenueItem}>
                  <Text style={s.revenueItemVal}>{stats.txCount}</Text>
                  <Text style={s.revenueItemLabel}>Sales</Text>
                </View>
                <View style={s.revenueDivider} />
                <View style={s.revenueItem}>
                  <Text style={s.revenueItemVal}>{fmt(stats.avgSale)}</Text>
                  <Text style={s.revenueItemLabel}>Avg/Sale</Text>
                </View>
              </View>
            </View>

            {/* ── Bar chart ── */}
            <View style={s.chartCard}>
              <SectionHeader
                title="Revenue Chart"
                sub={period === 'Today' ? 'By time of day' : period === 'Week' ? 'Last 7 days' : period === 'Month' ? 'By week' : 'By month'}
              />
              <BarChart data={chartData} />
            </View>

            {/* ── Top products ── */}
            {topProducts.length > 0 && (
              <View style={s.card}>
                <SectionHeader title="🏆 Top Products" sub={`By revenue · ${period.toLowerCase()}`} />
                {topProducts.map((p, i) => (
                  <View key={p.name} style={s.topRow}>
                    <View style={s.topRank}>
                      <Text style={s.topRankText}>#{i + 1}</Text>
                    </View>
                    <Text style={s.topEmoji}>{p.emoji}</Text>
                    <View style={s.topInfo}>
                      <Text style={s.topName} numberOfLines={1}>{p.name}</Text>
                      <Text style={s.topMeta}>{p.qty} sold · ₱{p.profit.toFixed(2)} profit</Text>
                    </View>
                    <Text style={s.topRevenue}>{fmt(p.revenue)}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* ── Category breakdown ── */}
            {categoryBreakdown.length > 0 && (
              <View style={s.card}>
                <SectionHeader title="📦 Sales by Category" sub="Revenue share" />
                {categoryBreakdown.map((c, i) => (
                  <View key={c.category} style={s.catRow}>
                    <View style={s.catLeft}>
                      <View style={[s.catDot, { backgroundColor: CAT_COLORS[i % CAT_COLORS.length] }]} />
                      <Text style={s.catName}>{c.category}</Text>
                      <Text style={s.catCount}>{c.count} sales</Text>
                    </View>
                    <View style={s.catRight}>
                      <Text style={s.catRevenue}>{fmt(c.revenue)}</Text>
                      <View style={s.catBarBg}>
                        <View style={[
                          s.catBar,
                          {
                            width: `${c.pct}%`,
                            backgroundColor: CAT_COLORS[i % CAT_COLORS.length],
                          }
                        ]} />
                      </View>
                      <Text style={s.catPct}>{c.pct.toFixed(0)}%</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* ── Payment methods ── */}
            {paymentBreakdown.length > 0 && (
              <View style={s.card}>
                <SectionHeader title="💳 Payment Methods" />
                <View style={s.payGrid}>
                  {paymentBreakdown.map(p => (
                    <View key={p.method} style={s.payCard}>
                      <Text style={s.payIcon}>
                        {p.method === 'Cash' ? '💵' : p.method === 'GCash' ? '📱' : p.method === 'Maya' ? '💙' : '📒'}
                      </Text>
                      <Text style={s.payMethod}>{p.method}</Text>
                      <Text style={s.payTotal}>{fmt(p.total)}</Text>
                      <Text style={s.payCount}>{p.count} tx</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}

        {/* ── Inventory health (always shown) ── */}
        <View style={s.card}>
          <SectionHeader title="📦 Inventory Health" sub="Current stock status" />

          <View style={s.invGrid}>
            {[
              { label: 'In Stock',  count: inventoryHealth.inStock,  bg: COLORS.emeraldLight, text: '#065F46' },
              { label: 'Low Stock', count: inventoryHealth.lowStock, bg: COLORS.primaryLight, text: '#92400E' },
              { label: 'Out',       count: inventoryHealth.outStock, bg: COLORS.roseLight,    text: '#9F1239' },
            ].map(item => (
              <View key={item.label} style={[s.invBox, { backgroundColor: item.bg }]}>
                <Text style={[s.invCount, { color: item.text }]}>{item.count}</Text>
                <Text style={[s.invLabel, { color: item.text }]}>{item.label}</Text>
              </View>
            ))}
          </View>

          <View style={s.invFooter}>
            <Text style={s.invFooterLabel}>Total inventory value (cost)</Text>
            <Text style={s.invFooterValue}>{fmt(inventoryHealth.totalVal)}</Text>
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.gray50 },
  content: { padding: SPACING.lg, paddingBottom: 100 },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: FONTS.sizes.sm, color: COLORS.gray400 },

  periodTabs: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg, padding: 3,
    marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.gray100,
  },
  periodTab: { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center', borderRadius: RADIUS.md },
  periodTabActive: { backgroundColor: COLORS.primary },
  periodText: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray500 },
  periodTextActive: { color: COLORS.white, fontWeight: '800' },

  noDataCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 40,
    alignItems: 'center', marginBottom: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 1,
  },
  noDataEmoji: { fontSize: 48, marginBottom: SPACING.md },
  noDataTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.gray700, marginBottom: 4 },
  noDataText: { fontSize: FONTS.sizes.sm, color: COLORS.gray400, textAlign: 'center' },

  // Revenue highlight card
  revenueCard: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.xl,
    padding: SPACING.xl, marginBottom: SPACING.lg,
  },
  revenueLabel: { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.75)', marginBottom: 4 },
  revenueValue: { fontSize: 36, fontWeight: '800', color: COLORS.white, letterSpacing: -1, marginBottom: SPACING.sm },
  changeBadge: { alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.full, marginBottom: SPACING.lg },
  changeText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  revenueRow: {
    flexDirection: 'row', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: SPACING.md,
  },
  revenueItem: { flex: 1, alignItems: 'center' },
  revenueItemVal: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.white },
  revenueItemLabel: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  revenueDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)' },

  // Chart card
  chartCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 2,
  },

  // Generic card
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 2,
  },

  sectionHeader: { marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.gray900 },
  sectionSub: { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 2 },

  // Top products
  topRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray50, gap: SPACING.sm,
  },
  topRank: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  topRankText: { fontSize: FONTS.sizes.xs, fontWeight: '800', color: '#92400E' },
  topEmoji: { fontSize: 18 },
  topInfo: { flex: 1 },
  topName: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray800 },
  topMeta: { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 1 },
  topRevenue: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: COLORS.primary },

  // Category breakdown
  catRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: COLORS.gray50, gap: SPACING.md,
  },
  catLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, width: 130 },
  catDot: { width: 10, height: 10, borderRadius: 5 },
  catName: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray700, flex: 1 },
  catCount: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  catRight: { flex: 1, alignItems: 'flex-end', gap: 3 },
  catRevenue: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: COLORS.gray800 },
  catBarBg: { width: '100%', height: 6, backgroundColor: COLORS.gray100, borderRadius: 3 },
  catBar: { height: 6, borderRadius: 3, minWidth: 4 },
  catPct: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },

  // Payment methods
  payGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  payCard: {
    flex: 1, minWidth: '45%', backgroundColor: COLORS.gray50,
    borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.gray200,
  },
  payIcon: { fontSize: 24, marginBottom: 4 },
  payMethod: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray700, marginBottom: 2 },
  payTotal: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.primary },
  payCount: { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 1 },

  // Inventory health
  invGrid: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  invBox: { flex: 1, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center' },
  invCount: { fontSize: FONTS.sizes.xl, fontWeight: '800' },
  invLabel: { fontSize: FONTS.sizes.xs, fontWeight: '600', marginTop: 1 },
  invFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.gray100,
  },
  invFooterLabel: { fontSize: FONTS.sizes.sm, color: COLORS.gray500 },
  invFooterValue: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.gray800 },
});

// ── Bar chart styles ───────────────────────────────────────────────────────────
const bc = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-end', paddingTop: SPACING.sm, gap: 3 },
  col: { flex: 1, alignItems: 'center' },
  value: { fontSize: 7, color: COLORS.gray500, marginBottom: 2, fontWeight: '600' },
  barBg: { width: '100%', justifyContent: 'flex-end', borderRadius: 4 },
  bar: { width: '100%', borderRadius: 4 },
  label: { fontSize: 9, color: COLORS.gray500, marginTop: 4, fontWeight: '600' },
});

// ── Stat card styles ───────────────────────────────────────────────────────────
const st = StyleSheet.create({
  card: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, elevation: 1, borderWidth: 1, borderColor: COLORS.gray100,
  },
  emoji: { fontSize: 22, marginBottom: 4 },
  value: { fontSize: FONTS.sizes.lg, fontWeight: '800' },
  label: { fontSize: FONTS.sizes.xs, color: COLORS.gray500, marginTop: 2, textAlign: 'center' },
  sub: { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 1 },
});