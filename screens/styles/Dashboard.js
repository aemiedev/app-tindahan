import { StyleSheet } from 'react-native';
import { FONTS, RADIUS, SPACING } from '../../theme';

export const C = {
g1:    '#1B3A45',   // deep steel blue     → primary dark
  g2:    '#264653',   // rich steel blue     → secondary / gradient
  g3:    '#2A9D8F',   // seafoam green       → active / accent ✅
  g4:    '#1F7568',   // deep seafoam        → supporting accent
  g5:    '#B7E4DC',   // light seafoam tint  → subtle highlights
  g6:    '#EDF7F5',   // soft mint surface   → card backgrounds
  g7:    '#FAFAF8',   // warm ivory white    → screen background
  white: '#FFFFFF',
  text:  '#1A2E35',   // deep blue-black     → primary text
  muted: '#4A6572',   // muted steel         → secondary text
  gray:  '#8E9EAB',   // cool gray
  sep:   '#DFF0ED',

};

// Gradient presets
export const G = {
  hero:   [C.g1, C.g2, C.g2],
  card:   [C.g2, C.g3],
  light:  [C.g4, C.g5],
  mint:   [C.g6, C.white],
  stat:   [C.g2, C.g2, C.g3],
  badge:  [C.g3, C.g4],
};

export const s = StyleSheet.create({
  root:    { flex: 1 },
  content: { paddingBottom: 100 },

  loadWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadText: { marginTop: 10, fontSize: 14, color: C.g3, fontWeight: '600' },

  // ── BG gradient covers full screen ───────────────────────────────────────
  bgGrad: { flex: 1 },

  // ── Greeting ──────────────────────────────────────────────────────────────
  greeting: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
  },
  greetSub:  { fontSize: 13,fontWeight: '500' },
  greetName: { fontSize: 24, fontWeight: '800', marginTop: 2, letterSpacing: -0.4 },
  datePill: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(8, 12, 8, 0.3)',
  },
  dateText: { fontSize: 12, fontWeight: '700' },

  // ── Hero card ─────────────────────────────────────────────────────────────
  hero: {
    marginHorizontal: 20, marginBottom: 16,
    borderRadius: 22, overflow: 'hidden',
    shadowColor: C.g1,
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  heroInner: {
    padding: 22,
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between',
    borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.20)',
  },
  heroLabel: { fontSize: 11, color: 'rgba(255,255,255,0.65)', fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  heroValue: { fontSize: 36, fontWeight: '900', color: C.white, letterSpacing: -1.2 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 20, marginTop: 10,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  heroBadgeText: { fontSize: 12, color: C.white, fontWeight: '700' },
  heroAvatar:    { width: 88, height: 128, resizeMode: 'contain', marginBottom: -22 },

  // ── Stat grid ─────────────────────────────────────────────────────────────
  statRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 10 },
  statCard: {
    flex: 1, borderRadius: 18, overflow: 'hidden',
    shadowColor: C.g1,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.20, shadowRadius: 8, elevation: 5,
  },
  statInner: {
    padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', borderRadius: 18,
  },
  statIcon:  { marginBottom: 10 },
  statLabel: { fontSize: 11, fontWeight: '600', color: 'rgba(255,255,255,0.70)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.4 },
  statValue: { fontSize: 20, fontWeight: '800', color: C.white, letterSpacing: -0.3 },
  statSub:   { fontSize: 11, color: 'rgba(255,255,255,0.60)', marginTop: 2 },

  // ── White section cards ───────────────────────────────────────────────────
  body: { paddingHorizontal: 20, paddingTop: 6 },

  card: {
    backgroundColor: C.white,
    borderRadius: 18, padding: 16, marginBottom: 12,
    shadowColor: C.g2,
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: C.text, letterSpacing: -0.2 },
  seeAll:    { fontSize: 13, fontWeight: '600', color: C.g3 },

  // ── Inline margin card ────────────────────────────────────────────────────
  inlineCard: {
    borderRadius: 18, overflow: 'hidden', marginBottom: 12,
    shadowColor: C.g2,
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 8, elevation: 5,
  },
  inlineInner: {
    paddingHorizontal: 16, paddingVertical: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', borderRadius: 18,
  },
  inlineLeft:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  inlineLabel: { fontSize: 15, fontWeight: '700', color: C.white },
  inlineValue: { fontSize: 22, fontWeight: '900', color: C.white, letterSpacing: -0.5 },

  // ── Alerts ────────────────────────────────────────────────────────────────
  alert: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    paddingVertical: 10, paddingHorizontal: 12,
    borderRadius: 12, marginBottom: 8,
  },
  alertText: { fontSize: 14, fontWeight: '700' },
  alertSub:  { fontSize: 12, marginTop: 2, lineHeight: 16 },

  sep: { height: StyleSheet.hairlineWidth, backgroundColor: C.g6, marginLeft: 50 },

  // ── Sale row ──────────────────────────────────────────────────────────────
  saleRow:   { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  saleEmoji: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: C.g7,
    alignItems: 'center', justifyContent: 'center',
  },
  saleName:  { fontSize: 14, fontWeight: '600', color: C.text },
  saleMeta:  { fontSize: 12, color: '#6B7280', marginTop: 1 },
  saleTotal: { marginLeft: 'auto', fontSize: 14, fontWeight: '800', color: C.g2 },

  // ── Stock row ─────────────────────────────────────────────────────────────
  stockRow:   { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  stockEmoji: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.g7, alignItems: 'center', justifyContent: 'center' },
  stockName:  { fontSize: 14, fontWeight: '600', color: C.text, marginBottom: 5 },
  stockBar:   { height: 4, backgroundColor: C.g6, borderRadius: 3, overflow: 'hidden' },
  stockFill:  { height: 4, borderRadius: 3 },
  stockQty:   { marginLeft: 'auto', fontSize: 13, fontWeight: '800', minWidth: 46, textAlign: 'right' },

  // ── Best seller ───────────────────────────────────────────────────────────
  bestCard: {
    borderRadius: 18, overflow: 'hidden', marginBottom: 12,
    shadowColor: C.g2,
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 8, elevation: 5,
  },
  bestInner: {
    padding: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', borderRadius: 18,
  },
  bestTag:  { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
  bestName: { fontSize: 17, fontWeight: '800', color: C.white, letterSpacing: -0.2 },
  bestMeta: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2, fontWeight: '600' },

  // ── Footer ────────────────────────────────────────────────────────────────
  footer: {
    borderRadius: 18, overflow: 'hidden', marginBottom: 8,
    shadowColor: C.g2,
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 8, elevation: 5,
  },
  footerInner: {
    padding: 14, flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', borderRadius: 18,
  },
  footerItem: { flex: 1, alignItems: 'center' },
  footerVal:  { fontSize: 16, fontWeight: '800', color: C.white, letterSpacing: -0.2 },
  footerLbl:  { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2, fontWeight: '600' },
  footerDiv:  { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.22)' },

  // ── Empty ─────────────────────────────────────────────────────────────────
  empty:     { alignItems: 'center', paddingVertical: 24, gap: 6 },
  emptyText: { fontSize: 14, color: '#9CA3AF' },
});