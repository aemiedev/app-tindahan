import { StyleSheet } from 'react-native';
import { FONTS, RADIUS, SPACING } from '../../theme';
import { G } from './theme.js';

export const s = StyleSheet.create({
  root:    { flex: 1 },
  content: { padding: SPACING.lg, paddingBottom: 120 },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: FONTS.sizes.sm, color: G.g3, fontWeight: '700' },

  // ── Banners ────────────────────────────────────────────────────────────────
  offlineBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FEF3C7', borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 10,
    marginBottom: SPACING.md,
    borderWidth: 1.5, borderColor: '#FCD34D',
    shadowColor: '#D97706', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10, shadowRadius: 4, elevation: 2,
  },
  offlineText: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: '#92400E', flex: 1 },
  syncRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, marginBottom: SPACING.sm,
    backgroundColor: 'rgba(42,157,143,0.07)', borderRadius: 12,
    paddingVertical: 7, paddingHorizontal: 14, alignSelf: 'center',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.14)',
  },
  syncText:   { fontSize: FONTS.sizes.xs, color: G.g3, fontWeight: '700' },
  onlineText: { fontSize: FONTS.sizes.xs, color: G.g3, fontWeight: '700' },

  // ── Main filter tabs (Today | Week | Month | All) ─────────────────────────
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: '#fff', borderRadius: 18, padding: 4,
    marginBottom: SPACING.md,
    shadowColor: '#0A2230', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 3,
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.10)',
  },
  filterTab:       { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 14 },
  filterTabActive: {
    backgroundColor: G.g2,
    shadowColor: G.g1, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },
  filterText:       { fontSize: 12, fontWeight: '700', color: G.muted },
  filterTextActive: { fontSize: 12, fontWeight: '800', color: '#fff' },

  // ── Shared strip wrapper ──────────────────────────────────────────────────
  stripBlock:        { marginBottom: SPACING.md },
  stripSectionLabel: {
    fontSize: 10, fontWeight: '800', color: 'rgba(38,70,83,0.38)',
    textTransform: 'uppercase', letterSpacing: 1.4,
    marginBottom: 9, marginLeft: 2,
  },
  stripScroll: { flexDirection: 'row', gap: 10, paddingBottom: 4 },

  // ── Month chip ────────────────────────────────────────────────────────────
  // Tall card chip: month abbrev large on top, year small below, badge at bottom.
  // Active indicator: teal dot top-right, dark teal fill.
  mChip: {
    alignItems: 'center',
    minWidth: 74, paddingHorizontal: 14, paddingTop: 14, paddingBottom: 11,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.15)',
    shadowColor: '#0A2230', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
    position: 'relative',
  },
  mChipActive: {
    backgroundColor: '#085041',
    borderColor: '#085041',
    shadowOpacity: 0.22, shadowRadius: 10, elevation: 5,
  },
  // Teal dot in top-right corner — only shown when active
  mDot: {
    position: 'absolute', top: 10, right: 10,
    width: 7, height: 7, borderRadius: 4,
    backgroundColor: '#5DCAA5',
  },
  mName: {
    fontSize: 20, fontWeight: '800', color: G.text, letterSpacing: -0.5,
  },
  mNameActive: { color: '#E1F5EE' },
  mYear: {
    fontSize: 11, fontWeight: '600', color: G.muted, marginTop: 1, marginBottom: 9,
  },
  mYearActive: { color: '#9FE1CB' },
  mBadge: {
    paddingHorizontal: 9, paddingVertical: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(42,157,143,0.08)',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.18)',
  },
  mBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderColor: 'rgba(255,255,255,0.22)',
  },
  mBadgeText: {
    fontSize: 9, fontWeight: '700', color: G.g3, letterSpacing: 0.2,
  },
  mBadgeTextActive: { color: '#9FE1CB' },

  // ── Week chip ─────────────────────────────────────────────────────────────
  // Wider chip: "Week N" + optional "now" pill on top row, date range in middle,
  // sale count badge at bottom. Active state uses deep teal fill.
  wChip: {
    alignItems: 'flex-start',
    minWidth: 110, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 11,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.15)',
    shadowColor: '#0A2230', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
    gap: 4,
  },
  wChipActive: {
    backgroundColor: '#0F6E56',
    borderColor: '#0F6E56',
    shadowOpacity: 0.22, shadowRadius: 10, elevation: 5,
  },
  wTopRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  wLabel: {
    fontSize: 14, fontWeight: '800', color: G.text, letterSpacing: -0.3,
  },
  wLabelActive: { color: '#E1F5EE' },

  // "now" pill — shown only on the current week chip
  wCurPill: {
    paddingHorizontal: 7, paddingVertical: 2,
    borderRadius: 99,
    backgroundColor: 'rgba(42,157,143,0.12)',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.30)',
  },
  wCurPillActive: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderColor: 'rgba(255,255,255,0.28)',
  },
  wCurText: { fontSize: 9, fontWeight: '800', color: G.g3, letterSpacing: 0.5 },
  wCurTextActive: { color: '#9FE1CB' },

  // Date range e.g. "Mar 1–7"
  wRange: {
    fontSize: 11, fontWeight: '600', color: G.muted,
  },
  wRangeActive: { color: '#5DCAA5' },

  // Sale count badge
  wBadge: {
    paddingHorizontal: 9, paddingVertical: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(42,157,143,0.08)',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.18)',
    marginTop: 2,
  },
  wBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderColor: 'rgba(255,255,255,0.22)',
  },
  wBadgeText: {
    fontSize: 9, fontWeight: '700', color: G.g3, letterSpacing: 0.2,
  },
  wBadgeTextActive: { color: '#9FE1CB' },

  // ── List card ──────────────────────────────────────────────────────────────
  listCard: {
    backgroundColor: '#fff', borderRadius: 22,
    shadowColor: '#0A2230', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09, shadowRadius: 12, elevation: 5,
    overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.07)',
  },
  listHeader: {
    paddingHorizontal: SPACING.lg, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: G.sep,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  listHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  listHeaderDot:  { width: 7, height: 7, borderRadius: 4, backgroundColor: G.g3 },
  listTitle:    { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.text, letterSpacing: -0.2 },
  listSubLabel: { fontSize: 10, fontWeight: '600', color: G.muted, marginTop: 1 },
  listRevenue:  {
    fontSize: FONTS.sizes.sm, fontWeight: '900', color: G.g3, letterSpacing: -0.2,
    backgroundColor: 'rgba(42,157,143,0.08)',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 10, overflow: 'hidden',
  },

  // ── Date group header ──────────────────────────────────────────────────────
  dateHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: 9,
    backgroundColor: G.g7,
    borderBottomWidth: 1, borderBottomColor: G.sep,
  },
  dateText: { fontSize: 11, fontWeight: '800', color: G.muted, textTransform: 'uppercase', letterSpacing: 0.6 },
  dateSub:  { fontSize: 11, fontWeight: '800', color: G.g3 },

  // ── Sale row ──────────────────────────────────────────────────────────────
  saleRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: SPACING.lg, paddingVertical: 13, gap: SPACING.md,
  },
  saleEmoji: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: G.g7, alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.10)', marginTop: 2,
  },
  saleMain:     { flex: 1, minWidth: 0 },
  saleName:     { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.text, marginBottom: 3, letterSpacing: -0.1 },
  saleMeta:     { fontSize: FONTS.sizes.xs, color: G.gray, fontWeight: '500' },
  saleDateFull: {
    fontSize: 11, color: G.muted, fontWeight: '600', marginTop: 4,
    paddingHorizontal: 7, paddingVertical: 2,
    backgroundColor: 'rgba(38,70,83,0.06)',
    borderRadius: 6, alignSelf: 'flex-start',
  },
  saleNote:    { fontSize: FONTS.sizes.xs, color: G.gray, fontStyle: 'italic', marginTop: 3 },
  saleMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 1 },
  salePayChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(42,157,143,0.09)', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8,
  },
  salePayText: { fontSize: 10, fontWeight: '700', color: G.g4 },
  saleRight:   { alignItems: 'flex-end', gap: 4, paddingTop: 2 },
  saleTotal:   { fontSize: 15, fontWeight: '900', color: G.text, letterSpacing: -0.3 },
  saleTime:    { fontSize: FONTS.sizes.xs, color: G.gray, fontWeight: '500' },

  sep: { height: 1, backgroundColor: G.sep, marginHorizontal: SPACING.lg },

  // ── Empty ──────────────────────────────────────────────────────────────────
  empty: { paddingVertical: 52, alignItems: 'center', paddingHorizontal: SPACING.xl },
  emptyIconWrap: {
    width: 72, height: 72, borderRadius: 22, backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.10)',
  },
  emptyTitle: { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.text, marginBottom: 6, letterSpacing: -0.2 },
  emptyText:  { fontSize: FONTS.sizes.sm, color: G.gray, textAlign: 'center', lineHeight: 20, fontWeight: '500' },

  // ── FAB ───────────────────────────────────────────────────────────────────
  fab: {
    position: 'absolute', bottom: 90, right: SPACING.lg,
    width: 58, height: 58, borderRadius: 29, backgroundColor: G.g3,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0A2230', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45, shadowRadius: 12, elevation: 10,
    borderWidth: 2, borderColor: 'rgba(42,157,143,0.35)',
  },
});

// ── Modal styles ──────────────────────────────────────────────────────────────
export const ms = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(8,20,26,0.72)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    height: '90%',
    borderWidth: 1, borderBottomWidth: 0, borderColor: 'rgba(42,157,143,0.18)',
  },
  handle: {
    width: 42, height: 4, backgroundColor: G.sep,
    borderRadius: 2, alignSelf: 'center', marginTop: 12,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: G.sep,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 34, height: 34, borderRadius: 11, backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(38,70,83,0.10)',
  },
  title:    { fontSize: FONTS.sizes.lg, fontWeight: '800', color: G.text, letterSpacing: -0.3 },
  closeBtn: {
    width: 34, height: 34, borderRadius: 11, backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(38,70,83,0.10)',
  },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    margin: SPACING.lg, borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 11,
    backgroundColor: G.g7, borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.12)',
  },
  searchInput: { flex: 1, fontSize: FONTS.sizes.sm, color: G.text, marginLeft: 8 },
  productRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: 13, gap: SPACING.md,
  },
  productEmoji: {
    width: 46, height: 46, borderRadius: 14, backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.10)',
  },
  productInfo:  { flex: 1 },
  productName:  { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.text, letterSpacing: -0.1 },
  productMeta:  { fontSize: FONTS.sizes.xs, color: G.gray, marginTop: 3, fontWeight: '500' },
  productPrice: { fontSize: 15, fontWeight: '900', color: G.g2, letterSpacing: -0.3 },
  sep:          { height: 1, backgroundColor: G.sep, marginHorizontal: SPACING.lg },
  emptyWrap:    { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyText:    { fontSize: FONTS.sizes.sm, color: G.gray, textAlign: 'center', marginTop: 14, fontWeight: '500' },
  body:         { padding: SPACING.xl, paddingTop: SPACING.lg },
  field:        { marginBottom: SPACING.md + 2 },
  label:        { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text, marginBottom: 8 },
  input: {
    borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.12)', borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 11,
    fontSize: FONTS.sizes.base, color: G.text, backgroundColor: G.g7,
  },
  selectedCard: {
    borderRadius: 20, overflow: 'hidden', marginBottom: SPACING.lg,
    shadowColor: '#0A2230', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22, shadowRadius: 10, elevation: 6,
  },
  selectedCardInner: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
  },
  selectedIconWrap: {
    width: 48, height: 48, borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
  },
  selectedName: { fontSize: FONTS.sizes.base, fontWeight: '900', color: '#fff', letterSpacing: -0.2 },
  selectedMeta: { fontSize: FONTS.sizes.xs, color: 'rgba(255,255,255,0.65)', marginTop: 3, fontWeight: '600' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  qtyBtn: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: G.g2,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: G.g1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.20, shadowRadius: 4, elevation: 3,
  },
  qtyInput: {
    flex: 1, borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.12)', borderRadius: 14,
    paddingVertical: 10, fontSize: 28, fontWeight: '900', color: G.text,
    backgroundColor: G.g7, textAlign: 'center',
  },
  totalCard: {
    borderRadius: 18, overflow: 'hidden', marginBottom: SPACING.md,
    shadowColor: '#0A2230', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.18, shadowRadius: 8, elevation: 5,
  },
  totalCardInner: { padding: 16, gap: 10 },
  totalRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel:  { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.55)', fontWeight: '600' },
  totalValue:  { fontSize: FONTS.sizes.lg, fontWeight: '900', color: '#fff', letterSpacing: -0.4 },
  profitValue: { fontSize: FONTS.sizes.lg, fontWeight: '900', color: '#6EE7B7', letterSpacing: -0.4 },
  totalDivider:{ height: 1, backgroundColor: 'rgba(255,255,255,0.12)' },
  paymentRow:  { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  payChip: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 22, borderWidth: 1.5,
    borderColor: 'rgba(38,70,83,0.12)', backgroundColor: G.g7,
  },
  payChipActive: { backgroundColor: G.g2, borderColor: G.g2 },
  payText:       { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.muted },
  payTextActive: { color: '#fff' },
  footer: {
    flexDirection: 'row', gap: SPACING.md,
    paddingHorizontal: SPACING.xl, paddingTop: SPACING.md,
    borderTopWidth: 1, borderTopColor: G.sep, paddingBottom: 4,
  },
  cancelBtn: {
    flex: 1, borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.15)',
    borderRadius: 16, paddingVertical: 13, alignItems: 'center', backgroundColor: G.g7,
  },
  cancelText:  { fontSize: FONTS.sizes.base, fontWeight: '700', color: G.muted },
  saveBtn: {
    flex: 2, backgroundColor: G.g3, borderRadius: 16, paddingVertical: 13, alignItems: 'center',
    shadowColor: '#0A2230', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 8, elevation: 6,
  },
  saveBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  saveText:     { fontSize: FONTS.sizes.base, fontWeight: '800', color: '#fff', letterSpacing: 0.1 },
});