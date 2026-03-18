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

// ── Screen styles ─────────────────────────────────────────────────────────────
export const s = StyleSheet.create({
  root:    { flex: 1 },
  content: { padding: SPACING.lg, paddingBottom: 120 },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: FONTS.sizes.sm, color: G.muted },

  // ── Banners ────────────────────────────────────────────────────────────────
  offlineBanner: {
    backgroundColor: '#FEF3C7', borderRadius: RADIUS.md, padding: SPACING.sm,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: '#FCD34D',
  },
  offlineText: { fontSize: FONTS.sizes.xs, fontWeight: '600', color: '#92400E', textAlign: 'center' },
  syncRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 },
  syncText:    { fontSize: FONTS.sizes.xs, color: G.muted },
  onlineText:  { fontSize: FONTS.sizes.xs, color: G.g3, fontWeight: '600' },

  // ── Summary card ──────────────────────────────────────────────────────────
  summaryCard: {
    backgroundColor: G.g2, borderRadius: RADIUS.xl,
    padding: SPACING.xl, marginBottom: SPACING.lg,
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.28, shadowRadius: 12, elevation: 7,
  },
  summaryTitle:   { fontSize: FONTS.sizes.sm, fontWeight: '700', color: 'rgba(255,255,255,0.75)', marginBottom: SPACING.md },
  summaryRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  summaryItem:    { flex: 1, alignItems: 'center' },
  summaryValue:   { fontSize: FONTS.sizes.xl, fontWeight: '800', color: G.white },
  summaryLabel:   { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  summaryDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.20)' },
  weekRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)', paddingTop: SPACING.md,
  },
  weekLabel: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.65)' },
  weekValue: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.white },

  // ── Filter tabs ────────────────────────────────────────────────────────────
  filterTabs: {
    flexDirection: 'row', backgroundColor: G.white,
    borderRadius: RADIUS.lg, padding: 3,
    marginBottom: SPACING.lg, borderWidth: 1, borderColor: G.g6,
  },
  filterTab:       { flex: 1, paddingVertical: SPACING.sm, alignItems: 'center', borderRadius: RADIUS.md },
  filterTabActive: { backgroundColor: G.g3 },
  filterText:      { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.muted },
  filterTextActive:{ color: G.white, fontWeight: '800' },

  // ── List card ──────────────────────────────────────────────────────────────
  listCard: {
    backgroundColor: G.white, borderRadius: RADIUS.xl,
    shadowColor: G.g2, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, elevation: 2, overflow: 'hidden',
  },
  listHeader: {
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: G.sep,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  listTitle:   { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text },
  listRevenue: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.g3 },

  // ── Date group header ──────────────────────────────────────────────────────
  dateHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
    backgroundColor: G.g7,
  },
  dateText: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: G.muted },
  dateSub:  { fontSize: FONTS.sizes.xs, fontWeight: '700', color: G.g3 },

  // ── Sale row ──────────────────────────────────────────────────────────────
  saleRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  saleEmoji: {
    width: 40, height: 40, borderRadius: RADIUS.md,
    backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  saleMain:    { flex: 1, minWidth: 0 },
  saleName:    { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text, marginBottom: 2 },
  saleMeta:    { fontSize: FONTS.sizes.xs, color: G.gray },
  saleNote:    { fontSize: FONTS.sizes.xs, color: G.gray, fontStyle: 'italic', marginTop: 1 },
  saleRight:   { alignItems: 'flex-end', gap: 2 },
  saleTotal:   { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.text },
  saleTime:    { fontSize: FONTS.sizes.xs, color: G.gray },
  salePending: { fontSize: 10 },

  sep:        { height: 1, backgroundColor: G.sep, marginHorizontal: SPACING.lg },
  empty:      { paddingVertical: 50, alignItems: 'center', paddingHorizontal: SPACING.xl },
  emptyEmoji: { fontSize: 48, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: G.text, marginBottom: 4 },
  emptyText:  { fontSize: FONTS.sizes.sm, color: G.gray, textAlign: 'center' },

  // ── FAB ───────────────────────────────────────────────────────────────────
  fab: {
    position: 'absolute', bottom: 90, right: SPACING.lg,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: G.g3,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.40, shadowRadius: 8, elevation: 6,
  },
  fabIcon: { fontSize: 28, color: G.white, lineHeight: 32 },
});

// ── Modal styles ──────────────────────────────────────────────────────────────
export const ms = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet:   { backgroundColor: G.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '90%' },
  handle:  { width: 40, height: 4, backgroundColor: G.sep, borderRadius: 2, alignSelf: 'center', marginTop: 10 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg,
    borderBottomWidth: 1, borderBottomColor: G.sep,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  backBtn:    { width: 32, height: 32, borderRadius: 16, backgroundColor: G.g7, alignItems: 'center', justifyContent: 'center' },
  backText:   { fontSize: 16, color: G.muted },
  title:      { fontSize: FONTS.sizes.lg, fontWeight: '800', color: G.text },
  closeBtn:   { width: 32, height: 32, borderRadius: 16, backgroundColor: G.g7, alignItems: 'center', justifyContent: 'center' },
  closeX:     { fontSize: FONTS.sizes.sm, color: G.muted },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: G.g7,
    margin: SPACING.lg, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderWidth: 1, borderColor: G.g6,
  },
  searchIcon:  { fontSize: 14, marginRight: SPACING.sm },
  searchInput: { flex: 1, fontSize: FONTS.sizes.sm, color: G.text },

  productRow:   { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, gap: SPACING.md },
  productEmoji: { width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: G.g7, alignItems: 'center', justifyContent: 'center' },
  productInfo:  { flex: 1 },
  productName:  { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text },
  productMeta:  { fontSize: FONTS.sizes.xs, color: G.gray, marginTop: 2 },
  productPrice: { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.g3 },
  sep:          { height: 1, backgroundColor: G.sep, marginHorizontal: SPACING.lg },

  emptyWrap:  { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText:  { fontSize: FONTS.sizes.sm, color: G.gray, textAlign: 'center' },

  body:  { padding: SPACING.xl },
  field: { marginBottom: SPACING.md },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.text, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: G.g6, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    fontSize: FONTS.sizes.base, color: G.text, backgroundColor: G.g7,
  },

  selectedCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: G.g7, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.lg,
    borderWidth: 1, borderColor: G.g6,
  },
  selectedName: { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.text },
  selectedMeta: { fontSize: FONTS.sizes.xs, color: G.muted, marginTop: 2 },

  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  qtyBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: G.g3, alignItems: 'center', justifyContent: 'center',
  },
  qtyInput: {
    flex: 1, borderWidth: 1.5, borderColor: G.g6, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm, fontSize: 24, fontWeight: '800',
    color: G.text, backgroundColor: G.g7,
  },

  totalCard: {
    backgroundColor: G.g7, borderRadius: RADIUS.lg,
    padding: SPACING.md, marginBottom: SPACING.md,
    borderWidth: 1, borderColor: G.g6,
  },
  totalRow:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  totalLabel: { fontSize: FONTS.sizes.sm, color: G.muted },
  totalValue: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: G.text },
  profitValue:{ fontSize: FONTS.sizes.lg, fontWeight: '800', color: G.g3 },

  paymentRow:    { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  payChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, borderWidth: 1.5,
    borderColor: G.g6, backgroundColor: G.white,
  },
  payChipActive: { backgroundColor: G.g3, borderColor: G.g3 },
  payIcon:       { fontSize: 14 },
  payText:       { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.muted },
  payTextActive: { color: G.white },

  footer: {
    flexDirection: 'row', gap: SPACING.md, padding: SPACING.xl,
    borderTopWidth: 1, borderTopColor: G.sep,
  },
  cancelBtn:  { flex: 1, borderWidth: 1, borderColor: G.g6, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center' },
  cancelText: { fontSize: FONTS.sizes.base, fontWeight: '600', color: G.muted },
  saveBtn:    {
    flex: 2, backgroundColor: G.g3, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md, alignItems: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },
  saveText: { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.white },
});