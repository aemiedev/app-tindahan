import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl, Image,
  Modal, Animated, Pressable, Easing,
} from 'react-native';

const AVATARS = {
  default:  require('./assets/img-1.png'),
  sad:      require('./assets/img-2.png'),
  congrats: require('./assets/img-3.png'),
};

import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../AuthContext';
import { s, C, G } from './styles/Dashboard.js';

// ── Cache config ───────────────────────────────────────────────────────────────
// Dashboard reads from the same AsyncStorage keys that Sales & Inventory write to.
// We read the Sales cache meta so the sync-age banner stays consistent across screens.
const CACHE_TTL_MS     = 7 * 24 * 60 * 60 * 1000;   // 7 days
const SYNC_INTERVAL_MS = 3 * 24 * 60 * 60 * 1000;   // 3 days

// ── Category icon map ─────────────────────────────────────────────────────────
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

// ── Storage helpers ───────────────────────────────────────────────────────────
const loadLocal = async (key) => {
  try { const d = await AsyncStorage.getItem(key); return d ? JSON.parse(d) : []; }
  catch { return []; }
};

// Reads the sales cache meta written by SalesScreen after every successful sync.
const loadSalesCacheMeta = async (uid) => {
  try {
    const d = await AsyncStorage.getItem(`tindahero_sales_cache_meta_${uid}`);
    return d ? JSON.parse(d) : null;
  } catch { return null; }
};

// ── Date helpers ──────────────────────────────────────────────────────────────
const toDate = (val) => {
  if (!val) return new Date(NaN);
  if (val?.toDate)   return val.toDate();
  if (val?.seconds)  return new Date(val.seconds * 1000);
  return new Date(val);
};

const isToday = (val) =>
  toDate(val).toDateString() === new Date().toDateString();

const isYesterday = (val) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return toDate(val).toDateString() === yesterday.toDateString();
};

// "This week" = last 7 days (including today)
const isThisWeek = (val) =>
  (new Date() - toDate(val)) / 86400000 <= 7;

// "Last week" = 8–14 days ago
const isLastWeek = (val) => {
  const diffDays = (new Date() - toDate(val)) / 86400000;
  return diffDays > 7 && diffDays <= 14;
};

const formatTime = (val) =>
  toDate(val).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });

// ── Delta calculator ──────────────────────────────────────────────────────────
// Returns { pct: string, up: bool } or null if both are 0.
const calcDelta = (current, previous) => {
  if (previous === 0 && current === 0) return null;
  if (previous === 0) return { pct: '100', up: true, isNew: true };
  const raw = ((current - previous) / previous) * 100;
  return { pct: Math.abs(raw).toFixed(0), up: raw >= 0, isNew: false };
};

// ── Time-based greeting ───────────────────────────────────────────────────────
const TIME_SLOTS = [
  { range: [0,  4],  greeting: (n) => `Still up, ${n}?`,         saleTip: 'Late-night restocking mode activated.'           },
  { range: [4,  6],  greeting: (n) => `Early bird, ${n}!`,       saleTip: 'First sales of the day hit different.'          },
  { range: [6,  9],  greeting: (n) => `Good morning, ${n}!`,     saleTip: 'Morning rush — stock your bestsellers up front.' },
  { range: [9,  11], greeting: (n) => `Good morning, ${n}!`,     saleTip: 'Steady flow time. Keep the counters clean.'      },
  { range: [11, 13], greeting: (n) => `Almost lunch, ${n}!`,     saleTip: 'Peak hour soon! Snacks & drinks move fast.'     },
  { range: [13, 15], greeting: (n) => `Good afternoon, ${n}!`,   saleTip: 'Good time to recount inventory.'                 },
  { range: [15, 17], greeting: (n) => `Golden hour glow, ${n}!`, saleTip: 'After-school crowd coming! Top up the snacks.' },
  { range: [17, 19], greeting: (n) => `Good evening, ${n}!`,     saleTip: 'Commuters stopping by, essentials sell fast.'   },
  { range: [19, 21], greeting: (n) => `Good evening, ${n}!`,     saleTip: 'Ulam & canned goods peak now!'                   },
  { range: [21, 23], greeting: (n) => `Winding down, ${n}?`,     saleTip: "Great time to tally today's sales."              },
  { range: [23, 24], greeting: (n) => `Almost midnight, ${n}!`,  saleTip: 'Log everything before you close up.'             },
];

const getTimeSlot = () => {
  const h = new Date().getHours();
  return TIME_SLOTS.find(({ range }) => h >= range[0] && h < range[1]) || TIME_SLOTS[0];
};
const greeting = (name) => getTimeSlot().greeting(name);
const saleTip  = ()     => getTimeSlot().saleTip;

// ── Formatters ────────────────────────────────────────────────────────────────
const fmt = (n) => {
  if (n >= 1_000_000) return `₱${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `₱${(n / 1_000).toFixed(1)}k`;
  return `₱${n.toFixed(2)}`;
};
const marginPct = (profit, revenue) =>
  revenue > 0 ? `${((profit / revenue) * 100).toFixed(1)}%` : '0%';

// ── Tips pool ─────────────────────────────────────────────────────────────────
const TIPS = [
  { icon: 'bulb-outline',             text: 'Bundle slow-movers with bestsellers. A ₱5 discount combo can clear old stock fast.' },
  { icon: 'cash-outline',             text: 'Offer loose change items near the counter — candies, matches, and sachet goods boost impulse buys.' },
  { icon: 'repeat-outline',           text: 'Track your top 10 products weekly. If they sell, never let them run out.' },
  { icon: 'people-outline',           text: 'Regular suki customers spend 3× more than walk-ins. Reward loyalty with a freebie every now and then.' },
  { icon: 'phone-portrait-outline',   text: "Accept GCash or Maya — customers often buy more when they don't have to count coins." },
  { icon: 'time-outline',             text: 'Restock before 6AM and 5PM. Those are your two peak windows for snacks and drinks.' },
  { icon: 'pricetag-outline',         text: 'Prices ending in ₱9 (₱19, ₱49) feel cheaper. Small tweak, real difference in sales.' },
  { icon: 'eye-outline',              text: 'Eye-level placement sells. Put your highest-margin items where customers look first.' },
  { icon: 'bar-chart-outline',        text: 'Your profit margin matters more than revenue. A ₱500 day at 40% margin beats ₱1,000 at 10%.' },
  { icon: 'nutrition-outline',        text: 'Stock both premium and budget versions. Customers appreciate having a choice.' },
  { icon: 'storefront-outline',       text: 'A clean, well-lit display can increase perceived value — even for the same products.' },
  { icon: 'calendar-outline',         text: 'Plan for peak days — fiesta, payday, and school events mean 2–3× normal demand.' },
  { icon: 'trending-up-outline',      text: 'Small consistent gains compound. Even an extra ₱50 profit daily adds up to ₱1,500 a month.' },
  { icon: 'shield-checkmark-outline', text: 'Always check expiry dates when restocking. A returned product costs more than its price.' },
  { icon: 'megaphone-outline',        text: 'Tell your neighbors what you carry. Word-of-mouth is your best and cheapest advertising.' },
];
const getRandomTip = () => TIPS[Math.floor(Math.random() * TIPS.length)];

// ── Revenue echo messages ─────────────────────────────────────────────────────
const getRevenueEcho = (revenue, profit, salesCount, firstName) => {
  if (salesCount === 0)  return `Wala pang benta ngayon, ${firstName}. Huwag mag-alala — the day is still young! Keep your shelves tidy and customers will come.`;
  if (revenue < 100)     return `You've made ${fmt(revenue)} today, ${firstName}. Every peso counts — ${salesCount} sale${salesCount > 1 ? 's' : ''} logged so far. Keep it going!`;
  if (revenue < 500)     return `Nice! Your revenue today is ${fmt(revenue)}, ${firstName} — with ${fmt(profit)} in profit from ${salesCount} sale${salesCount > 1 ? 's' : ''}. You're building good momentum!`;
  if (revenue < 1000)    return `Solid day, ${firstName}! You've earned ${fmt(revenue)} today with ${fmt(profit)} profit across ${salesCount} sales. You're on track for a great week.`;
  if (revenue < 5000)    return `Grabe, ${firstName}! ${fmt(revenue)} today — that's a strong day at the tindahan. ${fmt(profit)} profit, ${salesCount} sales. Keep that energy!`;
  return `Wow, ${firstName}! ${fmt(revenue)} in revenue today?! That's incredible — ${fmt(profit)} in profit from ${salesCount} sales. You're absolutely crushing it! 🔥`;
};

// ── Delta Chip (reusable inline comparison badge) ─────────────────────────────
function DeltaChip({ current, previous, label }) {
  const d = calcDelta(current, previous);
  if (!d) return null;
  const color = d.up ? '#6EE7B7' : '#FCA5A5';
  const icon  = d.up ? 'arrow-up-outline' : 'arrow-down-outline';
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', gap: 4,
      backgroundColor: d.up ? 'rgba(110,231,183,0.15)' : 'rgba(252,165,165,0.15)',
      paddingHorizontal: 8, paddingVertical: 4,
      borderRadius: 10, alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: d.up ? 'rgba(110,231,183,0.30)' : 'rgba(252,165,165,0.30)',
    }}>
      <Ionicons name={icon} size={11} color={color} />
      <Text style={{ fontSize: 11, fontWeight: '700', color }}>
        {d.isNew ? 'New!' : `${d.pct}%`}
      </Text>
      {label ? (
        <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', fontWeight: '600' }}>
          {` vs ${label}`}
        </Text>
      ) : null}
    </View>
  );
}

// ── Revenue Modal ─────────────────────────────────────────────────────────────
function RevenueModal({
  visible, onClose,
  revenue, profit, salesCount, firstName,
  yesterdayRevenue, yesterdaySalesCount,
  weekRevenue, lastWeekRevenue,
  weekSalesCount, lastWeekSalesCount,
}) {
  const slideAnim = useRef(new Animated.Value(80)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.93)).current;
  const [tip, setTip] = useState(getRandomTip);

  useEffect(() => {
    if (visible) {
      setTip(getRandomTip());
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 240, useNativeDriver: true, easing: Easing.out(Easing.ease) }),
        Animated.spring(slideAnim, { toValue: 0, tension: 72, friction: 11, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 72, friction: 11, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 0,    duration: 180, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 80,   duration: 180, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 0.93, duration: 180, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  const todayDelta = calcDelta(revenue, yesterdayRevenue);
  const weekDelta  = calcDelta(weekRevenue, lastWeekRevenue);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={{
        flex: 1, backgroundColor: 'rgba(8,20,26,0.75)',
        justifyContent: 'flex-end', opacity: fadeAnim,
      }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />

        <Animated.View style={{
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
          // Cap height so content never pushes close btn off screen
          maxHeight: '88%',
        }}>
          <LinearGradient
            colors={['#0D2530', '#1A3D4F', '#163D38']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={{
              borderTopLeftRadius: 34, borderTopRightRadius: 34,
              borderWidth: 1, borderBottomWidth: 0,
              borderColor: 'rgba(42,157,143,0.28)',
              overflow: 'hidden',
            }}>

            {/* ── Pinned top: handle + header — always visible ── */}
            <View style={{ paddingTop: 12, paddingHorizontal: 22 }}>
              {/* Drag handle */}
              <View style={{
                width: 42, height: 4, borderRadius: 2,
                backgroundColor: 'rgba(255,255,255,0.18)',
                alignSelf: 'center', marginBottom: 18,
              }} />

              {/* Modal header */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{
                    width: 42, height: 42, borderRadius: 14,
                    backgroundColor: 'rgba(42,157,143,0.22)',
                    alignItems: 'center', justifyContent: 'center',
                    borderWidth: 1, borderColor: 'rgba(42,157,143,0.38)',
                  }}>
                    <Ionicons name="receipt-outline" size={20} color={C.g5} />
                  </View>
                  <View>
                    <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.42)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.4 }}>
                      Today Only
                    </Text>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: C.white, letterSpacing: -0.4, marginTop: 1 }}>
                      Revenue Breakdown
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  activeOpacity={0.7}
                  style={{
                    width: 38, height: 38, borderRadius: 12,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    alignItems: 'center', justifyContent: 'center',
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)',
                  }}>
                  <Ionicons name="close" size={18} color="rgba(255,255,255,0.85)" />
                </TouchableOpacity>
              </View>
            </View>

            {/* ── Scrollable body — all cards live here ── */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 42 }}>


            {/* ── Today revenue block ── */}
            <LinearGradient
              colors={
                salesCount === 0
                  ? ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.03)']
                  : ['rgba(42,157,143,0.20)',  'rgba(42,157,143,0.07)']
              }
              style={{
                borderRadius: 24, padding: 20, marginBottom: 12,
                borderWidth: 1,
                borderColor: salesCount === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(42,157,143,0.24)',
              }}>

              {salesCount === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 10, gap: 10 }}>
                  <View style={{
                    width: 56, height: 56, borderRadius: 18,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    alignItems: 'center', justifyContent: 'center',
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
                  }}>
                    <Ionicons name="storefront-outline" size={26} color="rgba(255,255,255,0.35)" />
                  </View>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: 'rgba(255,255,255,0.55)', letterSpacing: -0.3 }}>
                    No sales yet today
                  </Text>
                  <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', fontWeight: '500', textAlign: 'center', lineHeight: 19 }}>
                    Your revenue and profit will{'\n'}show up here once you log a sale.
                  </Text>
                  {/* Still show yesterday for context */}
                  {yesterdayRevenue > 0 && (
                    <View style={{
                      backgroundColor: 'rgba(255,255,255,0.07)',
                      borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8,
                      borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
                    }}>
                      <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', fontWeight: '600', textAlign: 'center' }}>
                        {`Yesterday: ${fmt(yesterdayRevenue)} · ${yesterdaySalesCount} sale${yesterdaySalesCount !== 1 ? 's' : ''}`}
                      </Text>
                    </View>
                  )}
                </View>
              ) : (
                <>
                  <Text style={{
                    fontSize: 10, color: 'rgba(255,255,255,0.48)', fontWeight: '800',
                    letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: 6,
                  }}>
                    {/* Clearly label this as TODAY ONLY */}
                    Today's Revenue (this day only)
                  </Text>
                  <Text style={{ fontSize: 48, fontWeight: '900', color: C.white, letterSpacing: -2, lineHeight: 52, marginBottom: 10 }}>
                    {fmt(revenue)}
                  </Text>

                  {/* Today vs Yesterday delta */}
                  <DeltaChip current={revenue} previous={yesterdayRevenue} label="yesterday" />

                  {/* Stat chips */}
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                    {[
                      {
                        label: 'Profit',
                        value: profit > 0 ? fmt(profit) : '—',
                        color: profit > 0 ? '#6EE7B7' : 'rgba(255,255,255,0.30)',
                      },
                      {
                        label: 'Sales',
                        value: String(salesCount),
                        color: C.g5,
                      },
                      {
                        label: 'Margin',
                        value: revenue > 0 && profit > 0 ? marginPct(profit, revenue) : '—',
                        color: revenue > 0 && profit > 0 ? C.g5 : 'rgba(255,255,255,0.30)',
                      },
                    ].map((chip) => (
                      <View key={chip.label} style={{
                        flex: 1,
                        backgroundColor: 'rgba(255,255,255,0.09)',
                        borderRadius: 14, padding: 12,
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.11)',
                        alignItems: 'center',
                      }}>
                        <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.42)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 5 }}>
                          {chip.label}
                        </Text>
                        <Text style={{ fontSize: 18, fontWeight: '900', color: chip.color, letterSpacing: -0.4 }}>
                          {chip.value}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Yesterday row */}
                  <View style={{
                    marginTop: 12,
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)',
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', fontWeight: '600' }}>
                      {`Yesterday · ${yesterdaySalesCount} sale${yesterdaySalesCount !== 1 ? 's' : ''}`}
                    </Text>
                    <Text style={{ fontSize: 14, fontWeight: '800', color: 'rgba(255,255,255,0.60)' }}>
                      {fmt(yesterdayRevenue)}
                    </Text>
                  </View>
                </>
              )}
            </LinearGradient>

            {/* ── This week vs Last week block ── */}
            <View style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              borderRadius: 20, padding: 16, marginBottom: 12,
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
            }}>
              <Text style={{
                fontSize: 10, color: 'rgba(255,255,255,0.42)', fontWeight: '800',
                textTransform: 'uppercase', letterSpacing: 1.4, marginBottom: 12,
              }}>
                Week Comparison (7-day windows)
              </Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {/* This week */}
                <View style={{
                  flex: 1, backgroundColor: 'rgba(42,157,143,0.14)',
                  borderRadius: 14, padding: 14,
                  borderWidth: 1, borderColor: 'rgba(42,157,143,0.28)',
                }}>
                  <Text style={{ fontSize: 10, color: C.g5, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>
                    This Week
                  </Text>
                  <Text style={{ fontSize: 22, fontWeight: '900', color: C.white, letterSpacing: -0.8 }}>
                    {fmt(weekRevenue)}
                  </Text>
                  <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.42)', fontWeight: '600', marginTop: 4 }}>
                    {`${weekSalesCount} sale${weekSalesCount !== 1 ? 's' : ''}`}
                  </Text>
                  <View style={{ marginTop: 8 }}>
                    <DeltaChip current={weekRevenue} previous={lastWeekRevenue} label="last wk" />
                  </View>
                </View>
                {/* Last week */}
                <View style={{
                  flex: 1, backgroundColor: 'rgba(255,255,255,0.06)',
                  borderRadius: 14, padding: 14,
                  borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
                }}>
                  <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.42)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>
                    Last Week
                  </Text>
                  <Text style={{ fontSize: 22, fontWeight: '900', color: 'rgba(255,255,255,0.55)', letterSpacing: -0.8 }}>
                    {fmt(lastWeekRevenue)}
                  </Text>
                  <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.30)', fontWeight: '600', marginTop: 4 }}>
                    {`${lastWeekSalesCount} sale${lastWeekSalesCount !== 1 ? 's' : ''}`}
                  </Text>
                </View>
              </View>
            </View>

            {/* Echo message */}
            <View style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              borderRadius: 18, padding: 16, marginBottom: 12,
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
              flexDirection: 'row', gap: 12, alignItems: 'flex-start',
            }}>
              <Text style={{ fontSize: 22, marginTop: 1 }}>🏪</Text>
              <Text style={{ flex: 1, fontSize: 14, color: 'rgba(255,255,255,0.84)', lineHeight: 22, fontWeight: '500' }}>
                {getRevenueEcho(revenue, profit, salesCount, firstName)}
              </Text>
            </View>

            {/* Random tip */}
            <View style={{
              backgroundColor: 'rgba(42,157,143,0.13)',
              borderRadius: 18, padding: 16,
              borderWidth: 1, borderColor: 'rgba(42,157,143,0.26)',
              flexDirection: 'row', gap: 12, alignItems: 'flex-start',
              marginBottom: 10,
            }}>
              <View style={{
                width: 38, height: 38, borderRadius: 12,
                backgroundColor: 'rgba(42,157,143,0.28)',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                borderWidth: 1, borderColor: 'rgba(42,157,143,0.40)',
              }}>
                <Ionicons name={tip.icon} size={18} color={C.g5} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 10, color: C.g5, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.1, marginBottom: 5 }}>
                  💡 Tindahan Tip
                </Text>
                <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.80)', lineHeight: 20, fontWeight: '500' }}>
                  {tip.text}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setTip(getRandomTip())}
              activeOpacity={0.70}
              style={{
                flexDirection: 'row', alignItems: 'center',
                justifyContent: 'center', gap: 7,
                paddingVertical: 13,
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderRadius: 16,
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.11)',
              }}>
              <Ionicons name="refresh-outline" size={15} color="rgba(255,255,255,0.50)" />
              <Text style={{ fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.50)' }}>
                Another tip
              </Text>
            </TouchableOpacity>

            </ScrollView>{/* ── end scrollable body ── */}
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, warn, delta }) {
  return (
    <View style={s.statCard}>
      <LinearGradient
        colors={warn ? ['#7F1D1D', '#991B1B'] : G.stat}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <View style={s.statInner}>
          <View style={{
            width: 36, height: 36, borderRadius: 11,
            backgroundColor: 'rgba(255,255,255,0.13)',
            alignItems: 'center', justifyContent: 'center',
            marginBottom: 12,
          }}>
            <Ionicons name={icon} size={18} color={warn ? '#FCA5A5' : C.g5} />
          </View>
          <Text style={s.statLabel}>{label}</Text>
          <Text style={s.statValue}>{value}</Text>
          {sub   ? <Text style={s.statSub}>{sub}</Text> : null}
          {delta ? <DeltaChip {...delta} /> : null}
        </View>
      </LinearGradient>
    </View>
  );
}

// ── Product Icon ──────────────────────────────────────────────────────────────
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
    <Ionicons name={getCategoryIcon(item)} size={size} color={color || C.g3} />
  );
}

// ── Section Header ────────────────────────────────────────────────────────────
function CardHeader({ title }) {
  return (
    <View style={s.cardHeader}>
      <View style={s.cardTitleRow}>
        <View style={s.cardTitleDot} />
        <Text style={s.cardTitle}>{title}</Text>
      </View>
    </View>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function DashboardScreen({ onNavigate }) {
  const { user } = useAuth();
  const [sales, setSales]               = useState([]);
  const [products, setProducts]         = useState([]);
  const [suppliers, setSuppliers]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [refreshing, setRefreshing]     = useState(false);
  const [revenueModal, setRevenueModal] = useState(false);
  // ── Cache / network state ──
  const [isOnline, setIsOnline]         = useState(true);
  const [cacheExpired, setCacheExpired] = useState(false);
  const [lastSynced, setLastSynced]     = useState(null);

  const isOnlineRef = useRef(true);

  const firstName = useMemo(() =>
    (user?.displayName || user?.email || 'Tindero').split(' ')[0].split('@')[0],
    [user]
  );

  // ── Network listener ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    const unsub = NetInfo.addEventListener(state => {
      const connected = !!(state.isConnected && state.isInternetReachable !== false);
      setIsOnline(connected);
      isOnlineRef.current = connected;
    });
    return () => unsub();
  }, [user]);

  // ── Load from AsyncStorage (same keys Sales & Inventory write to) ─────────────
  const loadData = useCallback(async () => {
    const [s_, p, sup, meta] = await Promise.all([
      loadLocal(`tindahero_sales_${user.uid}`),
      loadLocal(`tindahero_products_${user.uid}`),
      loadLocal(`tindahero_suppliers_${user.uid}`),
      loadSalesCacheMeta(user.uid),
    ]);

    setSales(s_);
    setProducts(p);
    setSuppliers(sup);

    if (meta) {
      const now = Date.now();
      setCacheExpired(now > meta.expiresAt);
      setLastSynced(meta.lastSynced);
    } else {
      setCacheExpired(false);
      setLastSynced(null);
    }

    setLoading(false);
  }, [user]);

  useEffect(() => { if (user) loadData(); }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // ── Derived — all date windows ────────────────────────────────────────────────
  // Each bucket is ONLY its own window. The labels in the UI make this explicit.

  // Today (this calendar day only)
  const todaySales      = useMemo(() => sales.filter(s_ => isToday(s_.createdAt)),     [sales]);
  // Yesterday (previous calendar day only)
  const yesterdaySales  = useMemo(() => sales.filter(s_ => isYesterday(s_.createdAt)), [sales]);
  // This week (last 7 days including today)
  const weekSales       = useMemo(() => sales.filter(s_ => isThisWeek(s_.createdAt)),  [sales]);
  // Last week (days 8–14 ago)
  const lastWeekSales   = useMemo(() => sales.filter(s_ => isLastWeek(s_.createdAt)),  [sales]);
  // Recent 5 across all time
  const recentSales     = useMemo(() =>
    [...sales].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [sales]);

  // Revenue per window
  const todayRevenue     = useMemo(() => todaySales.reduce((t, s_)    => t + (s_.total || 0), 0), [todaySales]);
  const todayProfit      = useMemo(() => todaySales.reduce((t, s_)    => t + (s_.profit || 0), 0), [todaySales]);
  const yesterdayRevenue = useMemo(() => yesterdaySales.reduce((t, s_) => t + (s_.total || 0), 0), [yesterdaySales]);
  const weekRevenue      = useMemo(() => weekSales.reduce((t, s_)     => t + (s_.total || 0), 0), [weekSales]);
  const lastWeekRevenue  = useMemo(() => lastWeekSales.reduce((t, s_) => t + (s_.total || 0), 0), [lastWeekSales]);
  const allRevenue       = useMemo(() => sales.reduce((t, s_)         => t + (s_.total || 0), 0), [sales]);

  // Stock
  const outOfStock     = useMemo(() => products.filter(p => (p.stock || 0) <= 0),                                   [products]);
  const lowStock       = useMemo(() => products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) <= (p.low || 5)), [products]);
  const inStockCount   = useMemo(() => products.filter(p => (p.stock || 0) > (p.low || 5)).length,                  [products]);
  const inventoryValue = useMemo(() => products.reduce((t, p) => t + ((p.stock || 0) * (p.price || 0)), 0),         [products]);
  const activeSup      = useMemo(() => suppliers.filter(s_ => s_.status === 'Active').length,                        [suppliers]);

  // Best seller — today only
  const bestSeller = useMemo(() => {
    const map = {};
    todaySales.forEach(s_ => {
      if (!map[s_.productName]) {
        map[s_.productName] = {
          name: s_.productName, categoryIcon: s_.categoryIcon || null,
          category: s_.category || null, supplierLogo: s_.supplierLogo || null,
          qty: 0, revenue: 0,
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

  // Cache age label
  const cacheAgeLabel = useMemo(() => {
    if (!lastSynced) return null;
    const diffMs   = Date.now() - lastSynced;
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    const diffHrs  = Math.floor(diffMs / (60 * 60 * 1000));
    if (diffDays >= 1) return `${diffDays}d ago`;
    if (diffHrs  >= 1) return `${diffHrs}h ago`;
    return 'just now';
  }, [lastSynced]);

  if (loading) {
    return (
      <View style={s.loadWrap}>
        <ActivityIndicator color={C.g3} size="large" />
        <Text style={s.loadText}>Loading…</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            colors={[C.g3]} tintColor={C.g3} />
        }>

        {/* ── Sync status bar — sits ABOVE the greeting ── */}
        {cacheExpired ? (
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 10,
            backgroundColor: '#FEF2F2', borderRadius: 14,
            paddingHorizontal: 14, paddingVertical: 15, marginBottom: 14,
            borderWidth: 1.5, borderColor: '#FCA5A5',
            shadowColor: '#991B1B', shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
          }}>
            <View style={{
              width: 30, height: 30, borderRadius: 9,
              backgroundColor: '#FEE2E2',
              alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Ionicons name="warning-outline" size={15} color="#991B1B" />
            </View>
            <Text style={{ fontSize: 12, color: '#991B1B', fontWeight: '600', flex: 1, lineHeight: 18 }}>
              {'Data cache expired · Open Sales or Inventory to pull fresh data.'}
            </Text>
          </View>
        ) : !isOnline ? (
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 10,
            backgroundColor: '#FFFBEB', borderRadius: 14,
            paddingHorizontal: 14, paddingVertical: 11, marginBottom: 14,
            borderWidth: 1.5, borderColor: '#FCD34D',
            shadowColor: '#D97706', shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
          }}>
            <View style={{
              width: 30, height: 30, borderRadius: 9,
              backgroundColor: '#FEF3C7',
              alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Ionicons name="cloud-offline-outline" size={15} color="#92400E" />
            </View>
            <Text style={{ fontSize: 12, color: '#92400E', fontWeight: '600', flex: 1, lineHeight: 18 }}>
              {`Offline . Changes will sync when you're back online.`}
            </Text>
          </View>
        ) : lastSynced ? (
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 7,
            backgroundColor: 'rgba(42,157,143,0.07)',
            borderRadius: 12, paddingHorizontal: 10, paddingVertical: 7,
            marginTop:5, alignSelf: 'center',
            borderWidth: 1, borderColor: 'rgba(42,157,143,0.18)',
          }}>
            <Ionicons name="cloud-done-outline" size={13} color={C.g3} />
            <Text style={{ fontSize: 11, color: C.g3, fontWeight: '700' }}>
              {cacheAgeLabel ? `Synced ${cacheAgeLabel}` : 'All synced'}
            </Text>
          </View>
        ) : null}

        {/* ── Greeting row (greeting text left · date pill right) ── */}
        <View style={s.greeting}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={s.greetSub}>{greeting(firstName)}</Text>
            <Text style={[s.greetSub, { color: C.muted, marginTop: 3, fontSize: 12, fontWeight: '500' }]}>
              {saleTip()}
            </Text>
          </View>
          <View style={s.datePill}>
            <Text style={s.dateText}>
              {new Date().toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })}
            </Text>
          </View>
        </View>

        {/* ── Hero card — tappable — TODAY ONLY ── */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => setRevenueModal(true)}
          style={s.hero}>
          <LinearGradient colors={G.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <View style={s.heroInner}>
              <View style={{ flex: 1 }}>
                {/* "TODAY ONLY" label makes the scope crystal clear */}
                <Text style={[s.heroLabel, { opacity: 0.70, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' }]}>
                  Today's Revenue
                </Text>
                <Text style={s.heroValue}>{fmt(todayRevenue)}</Text>

                {/* Vs yesterday inline */}
                <View style={{ marginBottom: 6 }}>
                  <DeltaChip current={todayRevenue} previous={yesterdayRevenue} label="yesterday" />
                </View>

                <View style={s.heroBadge}>
                  <Ionicons name="trending-up-outline" size={13} color={C.white} />
                  <Text style={s.heroBadgeText}>
                    {`${fmt(todayProfit)} profit · ${todaySales.length} sale${todaySales.length !== 1 ? 's' : ''} today`}
                  </Text>
                </View>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 8 }}>
                <Image source={avatar} style={s.heroAvatar} />
                <View style={{
                  flexDirection: 'row', alignItems: 'center', gap: 4,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10,
                  borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
                }}>
                  <Ionicons name="hand-left-outline" size={11} color="rgba(255,255,255,0.55)" />
                  <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: '600' }}>
                    tap for details
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* ── Stat rows ── */}
        <View style={s.statRow}>
          <StatCard
            icon="calendar-outline"
            label="This Week"
            value={fmt(weekRevenue)}
            sub={`${weekSales.length} orders`}
            delta={{ current: weekRevenue, previous: lastWeekRevenue, label: 'last wk' }}
          />
          <StatCard
            icon="cube-outline"
            label="Inventory"
            value={`${inStockCount}/${products.length}`}
            sub="in stock"
            warn={outOfStock.length > 0}
          />
        </View>
        <View style={s.statRow}>
          <StatCard icon="pricetag-outline" label="Stock Value" value={fmt(inventoryValue)} sub="selling price" />
          <StatCard icon="person-outline"   label="Suppliers"   value={`${activeSup}`}      sub={`of ${suppliers.length} active`} />
        </View>

        {/* ── Body cards ── */}
        <View style={s.body}>

          {/* Margin inline card — today's margin */}
          <View style={s.inlineCard}>
            <LinearGradient colors={G.badge} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <View style={s.inlineInner}>
                <View style={s.inlineLeft}>
                  <View style={{
                    width: 40, height: 40, borderRadius: 12,
                    backgroundColor: 'rgba(255,255,255,0.16)',
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Ionicons name="analytics-outline" size={20} color={C.white} />
                  </View>
                  <View>
                    <Text style={s.inlineLabel}>Today's Margin</Text>
                    <Text style={s.inlineSub}>today's profit ÷ today's revenue</Text>
                  </View>
                </View>
                <Text style={s.inlineValue}>{marginPct(todayProfit, todayRevenue)}</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Stock alerts */}
          {(outOfStock.length > 0 || lowStock.length > 0) && (
            <View style={s.card}>
              <CardHeader title="Stock Alerts" />
              {outOfStock.length > 0 && (
                <View style={[s.alert, { backgroundColor: C.redBg, borderLeftColor: C.red }]}>
                  <Ionicons name="close-circle" size={19} color={C.red} style={{ marginTop: 1 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={[s.alertText, { color: C.red }]}>
                      {`${outOfStock.length} item${outOfStock.length > 1 ? 's' : ''} out of stock`}
                    </Text>
                    <Text style={[s.alertSub, { color: C.red, opacity: 0.7 }]}>
                      {`${outOfStock.slice(0, 3).map(p => p.name).join(', ')}${outOfStock.length > 3 ? '…' : ''}`}
                    </Text>
                  </View>
                </View>
              )}
              {lowStock.length > 0 && (
                <View style={[s.alert, { backgroundColor: '#FFFBEB', borderLeftColor: C.amber }]}>
                  <Ionicons name="alert-circle" size={19} color={C.amber} style={{ marginTop: 1 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={[s.alertText, { color: C.amber }]}>
                      {`${lowStock.length} item${lowStock.length > 1 ? 's' : ''} running low`}
                    </Text>
                    <Text style={[s.alertSub, { color: C.amber, opacity: 0.8 }]}>
                      {`${lowStock.slice(0, 3).map(p => `${p.name} (${p.stock})`).join(', ')}${lowStock.length > 3 ? '…' : ''}`}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Best seller — today only */}
          {bestSeller && (
            <View style={s.bestCard}>
              <LinearGradient colors={G.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <View style={s.bestInner}>
                  <View style={{ flex: 1 }}>
                    <View style={s.bestTagRow}>
                      <Ionicons name="star" size={12} color="rgba(255,255,255,0.75)" />
                      <Text style={s.bestTag}>Best Seller Today</Text>
                    </View>
                    <Text style={s.bestName}>{bestSeller.name}</Text>
                    <Text style={s.bestMeta}>{`${bestSeller.qty} units · ${fmt(bestSeller.revenue)}`}</Text>
                  </View>
                  <View style={s.bestIconWrap}>
                    <ProductIcon item={bestSeller} size={36} color="rgba(255,255,255,0.90)" />
                  </View>
                </View>
              </LinearGradient>
            </View>
          )}

          {/* Recent sales */}
          <View style={s.card}>
            <CardHeader title="Recent Sales" />
            {recentSales.length === 0 ? (
              <View style={s.empty}>
                <Ionicons name="cart-outline" size={34} color={C.g6} />
                <Text style={s.emptyText}>No sales yet today</Text>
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
              <CardHeader title="Low Stock" />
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
                          <View style={[s.stockFill, { width: `${ratio}%`, backgroundColor: isCrit ? C.red : C.g3 }]} />
                        </View>
                      </View>
                      <Text style={[s.stockQty, { color: isCrit ? C.red : C.g2 }]}>{`${p.stock} left`}</Text>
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

      {/* ── Revenue Modal ── */}
      <RevenueModal
        visible={revenueModal}
        onClose={() => setRevenueModal(false)}
        revenue={todayRevenue}
        profit={todayProfit}
        salesCount={todaySales.length}
        firstName={firstName}
        yesterdayRevenue={yesterdayRevenue}
        yesterdaySalesCount={yesterdaySales.length}
        weekRevenue={weekRevenue}
        lastWeekRevenue={lastWeekRevenue}
        weekSalesCount={weekSales.length}
        lastWeekSalesCount={lastWeekSales.length}
      />
    </>
  );
}