import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../../theme';

// ── Green palette tokens ───────────────────────────────────────────────────────
const G = {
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
  redBg: '#FEF2F2',
};

export const s = StyleSheet.create({
  root:    { flex: 1 },
  content: { padding: SPACING.lg, paddingBottom: 120 },

  // ── Banners ────────────────────────────────────────────────────────────────
  offlineBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FEF3C7', borderRadius: RADIUS.md,
    padding: SPACING.sm, marginBottom: SPACING.md,
    borderWidth: 1, borderColor: '#FCD34D',
  },
  offlineText: { fontSize: FONTS.sizes.xs, fontWeight: '600', color: '#92400E', flex: 1 },

  syncBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginBottom: SPACING.sm,
  },
  syncText: { fontSize: FONTS.sizes.xs, color: G.muted, fontWeight: '500' },

  onlineBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, marginBottom: SPACING.sm,
  },
  onlineText: { fontSize: FONTS.sizes.xs, color: G.g3, fontWeight: '600' },

  // ── Summary pills ──────────────────────────────────────────────────────────
  pills:     { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  pill:      { flex: 1, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center' },
  pillCount: { fontSize: FONTS.sizes.xl, fontWeight: '800' },
  pillLabel: { fontSize: FONTS.sizes.xs, fontWeight: '600', marginTop: 1 },

  // ── Search bar ─────────────────────────────────────────────────────────────
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: G.white, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderWidth: 1, borderColor: 'hsla(0, 0%, 0%, 0.51)',
    marginBottom: SPACING.md,
    shadowOpacity: 0.06, elevation: 1,
  },
  searchInput: { flex: 1, fontSize: FONTS.sizes.sm, color: G.text },

  // ── Category filter ────────────────────────────────────────────────────────
  catScroll:     { marginBottom: SPACING.lg },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: G.white, borderWidth: 1, borderColor: G.g6,
    marginRight: SPACING.sm,
  },
  catChipActive: { backgroundColor: G.g3, borderColor: G.g3 },
  catChipEmoji:  { fontSize: 12 },
  catText:       { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.muted },
  catTextActive: { color: G.white },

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
  listTitle:  { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text },
  listSubRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  listSub:    { fontSize: FONTS.sizes.xs, color: G.gray },

  // ── Product row ────────────────────────────────────────────────────────────
  row:      { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  rowEmoji: {
    width: 44, height: 44, borderRadius: RADIUS.md,
    backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  rowMain:  { flex: 1, minWidth: 0 },
  rowName:  { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text, marginBottom: 1 },
  rowMeta:  { fontSize: FONTS.sizes.xs, color: G.gray, marginBottom: 4 },
  rowStock: { fontSize: FONTS.sizes.xs, color: G.muted, marginTop: 2 },
  rowRight: { alignItems: 'flex-end', gap: 3, flexShrink: 0 },
  rowPrice: { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.text },
  rowActions:{ flexDirection: 'row', gap: 2 },
  actionBtn: { padding: 4 },

  // ── Pending badge ──────────────────────────────────────────────────────────
  pendingBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    marginHorizontal: SPACING.lg, marginBottom: SPACING.sm,
    backgroundColor: '#FEF3C7', borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm, paddingVertical: 2, alignSelf: 'flex-start',
  },
  pendingText: { fontSize: FONTS.sizes.xs, color: '#92400E', fontWeight: '600' },

  // ── Separator & empty ──────────────────────────────────────────────────────
  sep:       { height: 1, backgroundColor: G.sep, marginHorizontal: SPACING.lg },
  empty:     { paddingVertical: 50, alignItems: 'center', paddingHorizontal: SPACING.xl },
  emptyTitle:{ fontSize: FONTS.sizes.base, fontWeight: '700', color: G.text, marginBottom: 4 },
  emptyText: { fontSize: FONTS.sizes.sm, color: G.gray, textAlign: 'center' },

  // ── FAB ───────────────────────────────────────────────────────────────────
  fab: {
    position: 'absolute', bottom: 90, right: SPACING.lg,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: G.g3,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.40, shadowRadius: 8, elevation: 6,
  },
});

export const sk = StyleSheet.create({
  row:        { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  emoji:      { width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: G.sep },
  main:       { flex: 1, gap: 6 },
  line1:      { height: 12, width: '70%', backgroundColor: G.sep, borderRadius: 4 },
  line2:      { height: 10, width: '45%', backgroundColor: G.sep, borderRadius: 4 },
  bar:        { height: 5,  width: '90%', backgroundColor: G.sep, borderRadius: 4 },
  right:      { alignItems: 'flex-end', gap: 6 },
  price:      { height: 14, width: 40, backgroundColor: G.sep, borderRadius: 4 },
  badge:      { height: 18, width: 60, backgroundColor: G.sep, borderRadius: 9 },
  headerLine: { height: 12, width: '30%', backgroundColor: G.sep, borderRadius: 4 },
});

export const ms = StyleSheet.create({
  overlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet:    { backgroundColor: G.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '92%' },
  handle:   { width: 40, height: 4, backgroundColor: G.sep, borderRadius: 2, alignSelf: 'center', marginTop: 10 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg,
    borderBottomWidth: 1, borderBottomColor: G.sep,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title:      { fontSize: FONTS.sizes.lg, fontWeight: '800', color: G.text },
  closeBtn:   {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center',
  },

  body:  { padding: SPACING.xl },
  row2:  { flexDirection: 'row', gap: SPACING.md },
  field: { marginBottom: SPACING.md },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.text, marginBottom: 6 },
  req:   { color: G.red },

  input: {
    borderWidth: 1, borderColor: G.g1, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    fontSize: FONTS.sizes.base,
  },

  catRow:            { flexDirection: 'row', gap: SPACING.sm },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, borderWidth: 1.5,
    borderColor: G.g6, backgroundColor: G.white,
  },
  catChipActive:     { backgroundColor: G.g3, borderColor: G.g3 },
  catEmoji:          { fontSize: 14 },
  catChipText:       { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.muted },
  catChipTextActive: { color: G.white },

  footer: {
    flexDirection: 'row', gap: SPACING.md,
    padding: SPACING.xl,
    borderTopWidth: 1, borderTopColor: G.sep,
  },
  cancelBtn: {
    flex: 1, borderWidth: 1,
    borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center',
  },
  cancelText: { fontSize: FONTS.sizes.base, fontWeight: '600', color: G.muted },

  saveBtn: {
    flex: 1, backgroundColor: G.g1,
    borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },
  saveBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  saveText:     { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.white },
});