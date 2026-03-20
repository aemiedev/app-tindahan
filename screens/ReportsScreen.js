import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../AuthContext';
import { PageTitle } from '../components/ui';
import { s, bc, st, CAT_COLORS } from './styles/Report';
import {G} from './styles/theme.js'

// ── Storage ────────────────────────────────────────────────────────────────────
const loadLocal = async (key) => {
  try { const d = await AsyncStorage.getItem(key); return d ? JSON.parse(d) : []; }
  catch { return []; }
};

// ── Date helpers ───────────────────────────────────────────────────────────────
const startOf = (period) => {
  const now = new Date();
  switch (period) {
    case 'Today': return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    case 'Week':  { const d = new Date(now); d.setDate(d.getDate() - 6); d.setHours(0,0,0,0); return d; }
    case 'Month': return new Date(now.getFullYear(), now.getMonth(), 1);
    case 'Year':  return new Date(now.getFullYear(), 0, 1);
    default:      return new Date(0);
  }
};
const inPeriod = (iso, period) => new Date(iso) >= startOf(period);
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ── Bar chart ──────────────────────────────────────────────────────────────────
function BarChart({ data, valuePrefix = '₱', color = G.g4 }) {
  const max   = Math.max(...data.map(d => d.value), 1);
  const BAR_H = 80;
  return (
    <View style={bc.wrap}>
      {data.map((d, i) => (
        <View key={i} style={bc.col}>
          <Text style={bc.value}>
            {d.value > 0
              ? `${valuePrefix}${d.value >= 1000 ? (d.value / 1000).toFixed(1) + 'k' : d.value.toFixed(0)}`
              : ''}
          </Text>
          <View style={[bc.barBg, { height: BAR_H }]}>
            <View style={[bc.bar, {
              height: Math.max((d.value / max) * BAR_H, d.value > 0 ? 4 : 0),
              backgroundColor: d.highlight ? G.g3 : color,
              opacity: d.highlight ? 1 : 0.40,
            }]} />
          </View>
          <Text style={bc.label}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}

// ── Stat card ──────────────────────────────────────────────────────────────────
function StatCard({ emoji, label, value, sub, color = G.text }) {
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

// ── Main screen ────────────────────────────────────────────────────────────────
export default function ReportsScreen() {
  const { user } = useAuth();
  const [sales, setSales]           = useState([]);
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod]         = useState('Week');

  const PERIODS = ['Today', 'Week', 'Month', 'Year'];

  const loadData = async () => {
    const [s_, p] = await Promise.all([
      loadLocal(`tindahero_sales_${user.uid}`),
      loadLocal(`tindahero_products_${user.uid}`),
    ]);
    setSales(s_); setProducts(p); setLoading(false);
  };

  useEffect(() => { if (user) loadData(); }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const filtered = useMemo(() =>
    sales.filter(s_ => inPeriod(s_.createdAt, period)),
    [sales, period]
  );

  const stats = useMemo(() => {
    const revenue = filtered.reduce((sum, s_) => sum + (s_.total  || 0), 0);
    const profit  = filtered.reduce((sum, s_) => sum + (s_.profit || 0), 0);
    const txCount = filtered.length;
    const avgSale = txCount > 0 ? revenue / txCount : 0;
    const margin  = revenue > 0 ? (profit / revenue) * 100 : 0;

    const curr     = startOf(period);
    const prevStart = new Date(curr - (new Date() - curr));
    const prevSales   = sales.filter(s_ => { const d = new Date(s_.createdAt); return d >= prevStart && d < curr; });
    const prevRevenue = prevSales.reduce((sum, s_) => sum + (s_.total || 0), 0);
    const revChange   = prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue) * 100 : null;

    return { revenue, profit, txCount, avgSale, margin, revChange };
  }, [filtered, sales, period]);

  const chartData = useMemo(() => {
    if (period === 'Today') {
      return Array.from({ length: 7 }, (_, i) => {
        const h     = 8 + i * 2;
        const label = h < 12 ? `${h}AM` : h === 12 ? '12PM' : `${h - 12}PM`;
        const value = filtered
          .filter(s_ => { const hr = new Date(s_.createdAt).getHours(); return hr >= h && hr < h + 2; })
          .reduce((sum, s_) => sum + (s_.total || 0), 0);
        return { label, value, highlight: new Date().getHours() >= h && new Date().getHours() < h + 2 };
      });
    }
    if (period === 'Week') {
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (6 - i));
        const value = filtered
          .filter(s_ => new Date(s_.createdAt).toDateString() === d.toDateString())
          .reduce((sum, s_) => sum + (s_.total || 0), 0);
        return { label: DAYS[d.getDay()], value, highlight: i === 6 };
      });
    }
    if (period === 'Month') {
      const now   = new Date();
      const weeks = [
        { label: 'Wk 1', start: 1,  end: 7  },
        { label: 'Wk 2', start: 8,  end: 14 },
        { label: 'Wk 3', start: 15, end: 21 },
        { label: 'Wk 4', start: 22, end: 31 },
      ];
      return weeks.map((w, idx) => {
        const value = filtered
          .filter(s_ => { const d = new Date(s_.createdAt), day = d.getDate(); return d.getMonth() === now.getMonth() && day >= w.start && day <= w.end; })
          .reduce((sum, s_) => sum + (s_.total || 0), 0);
        return { label: w.label, value, highlight: Math.ceil(now.getDate() / 7) === idx + 1 };
      });
    }
    return Array.from({ length: 12 }, (_, i) => {
      const value = filtered
        .filter(s_ => new Date(s_.createdAt).getMonth() === i)
        .reduce((sum, s_) => sum + (s_.total || 0), 0);
      return { label: MONTHS[i], value, highlight: new Date().getMonth() === i };
    });
  }, [filtered, period]);

  const topProducts = useMemo(() => {
    const map = {};
    filtered.forEach(s_ => {
      if (!map[s_.productName]) map[s_.productName] = { name: s_.productName, emoji: s_.emoji || '📦', qty: 0, revenue: 0, profit: 0 };
      map[s_.productName].qty     += s_.qty    || 0;
      map[s_.productName].revenue += s_.total  || 0;
      map[s_.productName].profit  += s_.profit || 0;
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [filtered]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    filtered.forEach(s_ => {
      const cat = s_.category || 'Others';
      if (!map[cat]) map[cat] = { category: cat, revenue: 0, count: 0 };
      map[cat].revenue += s_.total || 0;
      map[cat].count   += 1;
    });
    const total = Object.values(map).reduce((sum, c) => sum + c.revenue, 0);
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .map(c => ({ ...c, pct: total > 0 ? (c.revenue / total) * 100 : 0 }));
  }, [filtered]);

  const paymentBreakdown = useMemo(() => {
    const map = {};
    filtered.forEach(s_ => {
      const pm = s_.payment || 'Cash';
      if (!map[pm]) map[pm] = { method: pm, total: 0, count: 0 };
      map[pm].total += s_.total || 0;
      map[pm].count += 1;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const inventoryHealth = useMemo(() => ({
    inStock:  products.filter(p => (p.stock || 0) > (p.low || 5)).length,
    lowStock: products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) <= (p.low || 5)).length,
    outStock: products.filter(p => (p.stock || 0) <= 0).length,
    totalVal: products.reduce((sum, p) => sum + ((p.stock || 0) * (p.cost || p.price || 0)), 0),
    total:    products.length,
  }), [products]);

  const fmt = (n) => {
    if (n >= 1_000_000) return `₱${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000)     return `₱${(n / 1_000).toFixed(1)}k`;
    return `₱${n.toFixed(2)}`;
  };
  const fmtChange = (pct) =>
    pct === null ? null : `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}% vs prev period`;

  if (loading) {
    return (
      <View style={s.loadingWrap}>
        <ActivityIndicator color={G.g3} size="large" />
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
            colors={[G.g3]} tintColor={G.g3} />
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

        {/* No data */}
        {filtered.length === 0 && (
          <View style={s.noDataCard}>
            <Text style={s.noDataEmoji}>📊</Text>
            <Text style={s.noDataTitle}>No sales data for {period.toLowerCase()}</Text>
            <Text style={s.noDataText}>Record sales to see your reports here.</Text>
          </View>
        )}

        {filtered.length > 0 && (
          <>
            {/* Revenue card */}
            <View style={s.revenueCard}>
              <Text style={s.revenueLabel}>Total Revenue</Text>
              <Text style={s.revenueValue}>{fmt(stats.revenue)}</Text>
              {fmtChange(stats.revChange) && (
                <View style={[s.changeBadge, {
                  backgroundColor: stats.revChange >= 0 ? G.g7 : '#FEF2F2',
                }]}>
                  <Text style={[s.changeText, {
                    color: stats.revChange >= 0 ? G.g2 : '#991B1B',
                  }]}>
                    {stats.revChange >= 0 ? '📈' : '📉'} {fmtChange(stats.revChange)}
                  </Text>
                </View>
              )}
              <View style={s.revenueRow}>
                {[
                  { val: fmt(stats.profit),              label: 'Profit'   },
                  { val: `${stats.margin.toFixed(1)}%`,  label: 'Margin'   },
                  { val: stats.txCount,                  label: 'Sales'    },
                  { val: fmt(stats.avgSale),             label: 'Avg/Sale' },
                ].map((item, i, arr) => (
                  <React.Fragment key={item.label}>
                    <View style={s.revenueItem}>
                      <Text style={s.revenueItemVal}>{item.val}</Text>
                      <Text style={s.revenueItemLabel}>{item.label}</Text>
                    </View>
                    {i < arr.length - 1 && <View style={s.revenueDivider} />}
                  </React.Fragment>
                ))}
              </View>
            </View>

            {/* Bar chart */}
            <View style={s.chartCard}>
              <SectionHeader
                title="Revenue Chart"
                sub={
                  period === 'Today' ? 'By time of day' :
                  period === 'Week'  ? 'Last 7 days' :
                  period === 'Month' ? 'By week' : 'By month'
                }
              />
              <BarChart data={chartData} />
            </View>

            {/* Top products */}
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

            {/* Category breakdown */}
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
                        <View style={[s.catBar, { width: `${c.pct}%`, backgroundColor: CAT_COLORS[i % CAT_COLORS.length] }]} />
                      </View>
                      <Text style={s.catPct}>{c.pct.toFixed(0)}%</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Payment methods */}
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

        {/* Inventory health */}
        <View style={s.card}>
          <SectionHeader title="📦 Inventory Health" sub="Current stock status" />
          <View style={s.invGrid}>
            {[
              { label: 'In Stock',  count: inventoryHealth.inStock,  bg: G.g7,      text: G.g2      },
              { label: 'Low Stock', count: inventoryHealth.lowStock, bg: '#FFFBEB',  text: '#92400E' },
              { label: 'Out',       count: inventoryHealth.outStock, bg: '#FEF2F2',  text: '#991B1B' },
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