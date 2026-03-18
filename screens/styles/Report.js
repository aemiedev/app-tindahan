import { StyleSheet } from 'react-native';
import { FONTS, RADIUS, SPACING } from '../../theme';

// ── Green palette tokens ───────────────────────────────────────────────────────
export const G = {
  g1:    '#0A4A2A',
  g2:    '#166534',
  g3:    '#16A34A',
  g4:    '#22C55E',
  g5:    '#4ADE80',
  g6:    '#BBF7D0',
  g7:    '#F0FDF4',
  white: '#FFFFFF',
  text:  '#052E16',
  muted: '#166534',
  sep:   '#DCFCE7',
  gray:  '#6B7280',
  red:   '#EF4444',
};

// Category chart colors — green-harmonious palette
export const CAT_COLORS = [
  '#16A34A', '#0D9488', '#0284C7', '#7C3AED',
  '#DB2777', '#D97706', '#65A30D',
];

// ── Screen styles ─────────────────────────────────────────────────────────────
export const s = StyleSheet.create({
  root:        { flex: 1},
  content:     { padding: SPACING.lg, paddingBottom: 100 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: FONTS.sizes.sm, color: G.muted },

  // ── Period tabs ────────────────────────────────────────────────────────────
  periodTabs: {
    flexDirection: 'row', backgroundColor: G.white,
    borderRadius: RADIUS.lg, padding: 3,
    marginBottom: SPACING.lg, borderWidth: 1, borderColor: G.g6,
  },
  periodTab:        { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center', borderRadius: RADIUS.md },
  periodTabActive:  { backgroundColor: G.g3 },
  periodText:       { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.muted },
  periodTextActive: { color: G.white, fontWeight: '800' },

  // ── No data ────────────────────────────────────────────────────────────────
  noDataCard: {
    backgroundColor: G.white, borderRadius: RADIUS.xl,
    padding: 40, alignItems: 'center', marginBottom: SPACING.lg,
    shadowColor: G.g2, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 1,
  },
  noDataEmoji: { fontSize: 48, marginBottom: SPACING.md },
  noDataTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: G.text, marginBottom: 4 },
  noDataText:  { fontSize: FONTS.sizes.sm, color: G.gray, textAlign: 'center' },

  // ── Revenue card (hero) ────────────────────────────────────────────────────
  revenueCard: {
    backgroundColor: G.g2, borderRadius: RADIUS.xl,
    padding: SPACING.xl, marginBottom: SPACING.lg,
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.28, shadowRadius: 12, elevation: 7,
  },
  revenueLabel:     { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.72)', marginBottom: 4 },
  revenueValue:     { fontSize: 36, fontWeight: '800', color: G.white, letterSpacing: -1, marginBottom: SPACING.sm },
  changeBadge:      { alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.full, marginBottom: SPACING.lg },
  changeText:       { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  revenueRow:       { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)', paddingTop: SPACING.md },
  revenueItem:      { flex: 1, alignItems: 'center' },
  revenueItemVal:   { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.white },
  revenueItemLabel: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.62)', marginTop: 2 },
  revenueDivider:   { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.18)' },

  // ── Cards ──────────────────────────────────────────────────────────────────
  chartCard: {
    backgroundColor: G.white, borderRadius: RADIUS.xl, padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: G.g2, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, elevation: 2,
  },
  card: {
    backgroundColor: G.white, borderRadius: RADIUS.xl, padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: G.g2, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, elevation: 2,
  },

  // ── Section header ─────────────────────────────────────────────────────────
  sectionHeader: { marginBottom: SPACING.md },
  sectionTitle:  { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.text },
  sectionSub:    { fontSize: FONTS.sizes.xs, color: G.gray, marginTop: 2 },

  // ── Top products ───────────────────────────────────────────────────────────
  topRow:      { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: G.sep, gap: SPACING.sm },
  topRank:     { width: 24, height: 24, borderRadius: 12, backgroundColor: G.g7, alignItems: 'center', justifyContent: 'center' },
  topRankText: { fontSize: FONTS.sizes.xs, fontWeight: '800', color: G.g2 },
  topEmoji:    { fontSize: 18 },
  topInfo:     { flex: 1 },
  topName:     { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text },
  topMeta:     { fontSize: FONTS.sizes.xs, color: G.gray, marginTop: 1 },
  topRevenue:  { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.g3 },

  // ── Category breakdown ─────────────────────────────────────────────────────
  catRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: G.sep, gap: SPACING.md },
  catLeft:    { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, width: 130 },
  catDot:     { width: 10, height: 10, borderRadius: 5 },
  catName:    { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.text, flex: 1 },
  catCount:   { fontSize: FONTS.sizes.xs, color: G.gray },
  catRight:   { flex: 1, alignItems: 'flex-end', gap: 3 },
  catRevenue: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.text },
  catBarBg:   { width: '100%', height: 6, backgroundColor: G.sep, borderRadius: 3 },
  catBar:     { height: 6, borderRadius: 3, minWidth: 4 },
  catPct:     { fontSize: FONTS.sizes.xs, color: G.gray },

  // ── Payment methods ────────────────────────────────────────────────────────
  payGrid:   { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  payCard:   { flex: 1, minWidth: '45%', backgroundColor: G.g7, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', borderWidth: 1, borderColor: G.g6 },
  payIcon:   { fontSize: 24, marginBottom: 4 },
  payMethod: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text, marginBottom: 2 },
  payTotal:  { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.g3 },
  payCount:  { fontSize: FONTS.sizes.xs, color: G.gray, marginTop: 1 },

  // ── Inventory health ───────────────────────────────────────────────────────
  invGrid:        { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  invBox:         { flex: 1, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center' },
  invCount:       { fontSize: FONTS.sizes.xl, fontWeight: '800' },
  invLabel:       { fontSize: FONTS.sizes.xs, fontWeight: '600', marginTop: 1 },
  invFooter:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: SPACING.md, borderTopWidth: 1, borderTopColor: G.sep },
  invFooterLabel: { fontSize: FONTS.sizes.sm, color: G.muted },
  invFooterValue: { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.text },
});

// ── Bar chart styles ──────────────────────────────────────────────────────────
export const bc = StyleSheet.create({
  wrap:  { flexDirection: 'row', alignItems: 'flex-end', paddingTop: SPACING.sm, gap: 3 },
  col:   { flex: 1, alignItems: 'center' },
  value: { fontSize: 7, color: G.muted, marginBottom: 2, fontWeight: '600' },
  barBg: { width: '100%', justifyContent: 'flex-end', borderRadius: 4 },
  bar:   { width: '100%', borderRadius: 4 },
  label: { fontSize: 9, color: G.gray, marginTop: 4, fontWeight: '600' },
});

// ── Stat card styles ──────────────────────────────────────────────────────────
export const st = StyleSheet.create({
  card: {
    flex: 1, backgroundColor: G.white, borderRadius: RADIUS.lg,
    padding: SPACING.md, alignItems: 'center',
    shadowColor: G.g2, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 1,
    borderWidth: 1, borderColor: G.g6,
  },
  emoji: { fontSize: 22, marginBottom: 4 },
  value: { fontSize: FONTS.sizes.lg, fontWeight: '800' },
  label: { fontSize: FONTS.sizes.xs, color: G.muted, marginTop: 2, textAlign: 'center' },
  sub:   { fontSize: FONTS.sizes.xs, color: G.gray, marginTop: 1 },
});