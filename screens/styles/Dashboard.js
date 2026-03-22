import { StyleSheet } from 'react-native';

export const C = {
  g1:    '#0F2A35',   // deepest midnight teal
  g2:    '#1B3E4F',   // deep steel blue
  g3:    '#2A9D8F',   // seafoam green — main accent
  g4:    '#1F7568',   // deep seafoam
  g5:    '#A8DACE',   // light seafoam tint
  g6:    '#E8F5F2',   // soft mint surface
  g7:    '#F4FAF8',   // near-white warm bg
  white: '#FFFFFF',
  text:  '#0F2230',
  muted: '#4A6572',
  gray:  '#8FA8B2',
  sep:   '#D6EDE9',
  red:   '#E53535',
  redBg: '#FEF2F2',
  amber: '#D97706',
};

export const G = {
  hero:  [C.g1, '#1A3B4A', C.g2],
  card:  [C.g2, C.g3],
  light: [C.g4, C.g5],
  mint:  [C.g6, C.white],
  stat:  ['#1C3F52', '#1E4D5E', C.g3],
  badge: [C.g3, C.g4],
};

export const s = StyleSheet.create({
  root:    { flex: 1 },
  content: { paddingBottom: 110 },

  loadWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadText: { marginTop: 10, fontSize: 14, color: C.g3, fontWeight: '700' },

  bgGrad: { flex: 1 },

  // ── Greeting ──────────────────────────────────────────────────────────────
  greeting: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 22, paddingBottom: 18,
  },
  greetSub:  { fontSize: 14, fontWeight: '600', color: C.text },
  greetName: { fontSize: 26, fontWeight: '800', marginTop: 2, letterSpacing: -0.5, color: C.text },
  datePill: {
    backgroundColor: 'rgba(42,157,143,0.10)',
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(42,157,143,0.22)',
  },
  dateText: { fontSize: 12, fontWeight: '700', color: C.g4 },

  // ── Hero card ─────────────────────────────────────────────────────────────
  hero: {
    marginHorizontal: 20, marginBottom: 18,
    borderRadius: 26, overflow: 'hidden',
    shadowColor: C.g1,
    shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.45, shadowRadius: 22, elevation: 14,
  },
  heroInner: {
    padding: 24,
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between',
    borderRadius: 26,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  heroLabel: {
    fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: '800',
    letterSpacing: 2, textTransform: 'uppercase', marginBottom: 6,
  },
  heroValue: { fontSize: 40, fontWeight: '900', color: C.white, letterSpacing: -1.5, lineHeight: 44 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 22, marginTop: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
  },
  heroBadgeText: { fontSize: 12, color: C.white, fontWeight: '700' },
  heroAvatar:    { width: 92, height: 130, resizeMode: 'contain', marginBottom: -24 },

  // ── Stat grid ─────────────────────────────────────────────────────────────
  statRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginBottom: 12 },
  statCard: {
    flex: 1, borderRadius: 22, overflow: 'hidden',
    shadowColor: '#0A2230',
    shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.22, shadowRadius: 10, elevation: 7,
  },
  statInner: {
    padding: 18,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', borderRadius: 22,
  },
  statIcon:  { marginBottom: 12 },
  statLabel: {
    fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.60)',
    marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.8,
  },
  statValue: { fontSize: 22, fontWeight: '900', color: C.white, letterSpacing: -0.4 },
  statSub:   { fontSize: 11, color: 'rgba(255,255,255,0.50)', marginTop: 3, fontWeight: '600' },

  // ── White section body ────────────────────────────────────────────────────
  body: { paddingHorizontal: 20, paddingTop: 4 },

  card: {
    backgroundColor: C.white,
    borderRadius: 22, padding: 18, marginBottom: 14,
    shadowColor: '#0A2230',
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.09, shadowRadius: 12, elevation: 5,
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.07)',
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 14, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: C.sep,
  },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitleDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.g3 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.text, letterSpacing: -0.3 },
  seeAll:    { fontSize: 13, fontWeight: '700', color: C.g3 },

  // ── Inline margin card ────────────────────────────────────────────────────
  inlineCard: {
    borderRadius: 22, overflow: 'hidden', marginBottom: 14,
    shadowColor: C.g4,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 6,
  },
  inlineInner: {
    paddingHorizontal: 20, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', borderRadius: 22,
  },
  inlineLeft:  { flexDirection: 'row', alignItems: 'center', gap: 12 },
  inlineLabel: { fontSize: 15, fontWeight: '700', color: C.white },
  inlineSub:   { fontSize: 11, color: 'rgba(255,255,255,0.60)', marginTop: 2, fontWeight: '600' },
  inlineValue: { fontSize: 28, fontWeight: '900', color: C.white, letterSpacing: -0.8 },

  // ── Alerts ────────────────────────────────────────────────────────────────
  alert: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingVertical: 12, paddingHorizontal: 14,
    borderRadius: 14, marginBottom: 8,
    borderLeftWidth: 3,
  },
  alertText: { fontSize: 13, fontWeight: '800' },
  alertSub:  { fontSize: 12, marginTop: 3, lineHeight: 17 },

  sep: { height: StyleSheet.hairlineWidth, backgroundColor: C.sep, marginLeft: 54 },

  // ── Sale row ──────────────────────────────────────────────────────────────
  saleRow:   { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  saleEmoji: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: C.g7,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: C.sep,
  },
  saleName:  { fontSize: 14, fontWeight: '700', color: C.text, letterSpacing: -0.1 },
  saleMeta:  { fontSize: 12, color: C.gray, marginTop: 2, fontWeight: '500' },
  saleTotal: { marginLeft: 'auto', fontSize: 15, fontWeight: '900', color: C.g2 },

  // ── Stock row ─────────────────────────────────────────────────────────────
  stockRow:   { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 11 },
  stockEmoji: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: C.g7,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: C.sep,
  },
  stockName:  { fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 7, letterSpacing: -0.1 },
  stockBar:   { height: 6, backgroundColor: C.g6, borderRadius: 6, overflow: 'hidden' },
  stockFill:  { height: 6, borderRadius: 6 },
  stockQty:   { marginLeft: 'auto', fontSize: 13, fontWeight: '900', minWidth: 52, textAlign: 'right' },

  // ── Best seller ───────────────────────────────────────────────────────────
  bestCard: {
    borderRadius: 22, overflow: 'hidden', marginBottom: 14,
    shadowColor: C.g2,
    shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 7,
  },
  bestInner: {
    padding: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', borderRadius: 22,
  },
  bestTagRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  bestTag:  { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.70)', textTransform: 'uppercase', letterSpacing: 1.2 },
  bestName: { fontSize: 20, fontWeight: '900', color: C.white, letterSpacing: -0.4, lineHeight: 24 },
  bestMeta: { fontSize: 13, color: 'rgba(255,255,255,0.70)', marginTop: 4, fontWeight: '600' },
  bestIconWrap: {
    width: 68, height: 68,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
  },

  // ── Footer ────────────────────────────────────────────────────────────────
  footer: {
    borderRadius: 22, overflow: 'hidden', marginBottom: 10,
    shadowColor: C.g2,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 10, elevation: 6,
  },
  footerInner: {
    paddingVertical: 16, paddingHorizontal: 10,
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', borderRadius: 22,
  },
  footerItem: { flex: 1, alignItems: 'center', gap: 3 },
  footerVal:  { fontSize: 17, fontWeight: '900', color: C.white, letterSpacing: -0.3 },
  footerLbl:  { fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  footerDiv:  { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.18)' },

  // ── Empty ─────────────────────────────────────────────────────────────────
  empty:     { alignItems: 'center', paddingVertical: 28, gap: 8 },
  emptyText: { fontSize: 14, color: C.gray, fontWeight: '600' },
});