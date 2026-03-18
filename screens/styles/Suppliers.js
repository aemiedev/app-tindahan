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
  redBg: '#FEF2F2',
};

// ── Status badge colors ────────────────────────────────────────────────────────
export const STATUS_COLORS = {
  Active:   { bg: G.g7,      text: G.g2     },
  Inactive: { bg: '#FEF2F2', text: '#991B1B' },
};

// ── Screen styles ─────────────────────────────────────────────────────────────
export const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: G.g7 },
  content: { padding: SPACING.lg, paddingBottom: 120 },

  // ── Banners ────────────────────────────────────────────────────────────────
  offlineBanner: {
    backgroundColor: '#FEF3C7', borderRadius: RADIUS.md, padding: SPACING.sm,
    marginBottom: SPACING.md, borderWidth: 1, borderColor: '#FCD34D',
  },
  offlineText: { fontSize: FONTS.sizes.xs, fontWeight: '600', color: '#92400E', textAlign: 'center' },
  syncRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 },
  syncText:    { fontSize: FONTS.sizes.xs, color: G.muted },
  onlineText:  { fontSize: FONTS.sizes.xs, color: G.g3, fontWeight: '600' },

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
    borderWidth: 1, borderColor: G.g6, marginBottom: SPACING.md,
    shadowColor: G.g2, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 1,
  },
  searchInput: { flex: 1, fontSize: FONTS.sizes.sm, color: G.text },
  searchClear: { fontSize: FONTS.sizes.sm, color: G.g5 },

  // ── Category filter ────────────────────────────────────────────────────────
  catScroll:     { marginBottom: SPACING.lg },
  catChip: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full, backgroundColor: G.white,
    borderWidth: 1, borderColor: G.g6, marginRight: SPACING.sm,
  },
  catChipActive: { backgroundColor: G.g3, borderColor: G.g3 },
  catText:       { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.muted },
  catTextActive: { color: G.white },

  // ── List wrap ──────────────────────────────────────────────────────────────
  listWrap: {
    backgroundColor: G.white, borderRadius: RADIUS.xl, overflow: 'hidden',
    shadowColor: G.g2, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, elevation: 2,
  },
  listHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: G.sep,
  },
  listTitle: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text },
  listSub:   { fontSize: FONTS.sizes.xs, color: G.gray },

  // ── Supplier card ──────────────────────────────────────────────────────────
  card: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: G.sep,
  },
  cardLeft:     { flexDirection: 'row', alignItems: 'center', flex: 1, gap: SPACING.md },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: G.g3, alignItems: 'center', justifyContent: 'center',
  },
  avatarText:   { fontSize: FONTS.sizes.lg, fontWeight: '800', color: G.white },
  cardInfo:     { flex: 1 },
  cardName:     { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text, marginBottom: 3 },
  cardMeta:     { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  cardContact:  { fontSize: FONTS.sizes.xs, color: G.muted },
  cardProducts: { fontSize: FONTS.sizes.xs, color: G.gray },
  cardRight:    { alignItems: 'flex-end', gap: 4, marginLeft: SPACING.sm },
  statusBadge:  { paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: RADIUS.full },
  statusText:   { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  cardCategory: { fontSize: FONTS.sizes.xs, color: G.gray },
  pendingText:  { fontSize: 10, color: '#92400E' },

  // ── Empty ─────────────────────────────────────────────────────────────────
  empty:      { paddingVertical: 60, alignItems: 'center', paddingHorizontal: SPACING.xl },
  emptyEmoji: { fontSize: 52, marginBottom: SPACING.md },
  emptyTitle: { fontSize: FONTS.sizes.base, fontWeight: '700', color: G.text, marginBottom: 4 },
  emptyText:  { fontSize: FONTS.sizes.sm, color: G.gray, textAlign: 'center' },

  // ── FAB ───────────────────────────────────────────────────────────────────
  fab: {
    position: 'absolute', bottom: 90, right: SPACING.lg,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: G.g3, alignItems: 'center', justifyContent: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.40, shadowRadius: 8, elevation: 6,
  },
});

// ── Detail modal styles ───────────────────────────────────────────────────────
export const dt = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet:   { backgroundColor: G.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  handle:  { width: 40, height: 4, backgroundColor: G.sep, borderRadius: 2, alignSelf: 'center', marginTop: 10 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md,
  },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: G.g7, alignItems: 'center', justifyContent: 'center',
  },
  actions: { flexDirection: 'row', gap: SPACING.sm },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    backgroundColor: G.g7, borderRadius: RADIUS.md,
    borderWidth: 1, borderColor: G.g6,
  },
  editText:   { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.g2 },
  deleteBtn:  {
    width: 36, height: 36, borderRadius: RADIUS.md,
    backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center',
  },
  deleteText: { fontSize: 16 },

  body:      { padding: SPACING.xl, paddingBottom: 40 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg, marginBottom: SPACING.xl },
  avatar:    { width: 64, height: 64, borderRadius: 32, backgroundColor: G.g3, alignItems: 'center', justifyContent: 'center' },
  avatarText:{ fontSize: 28, fontWeight: '800', color: G.white },
  name:      { fontSize: FONTS.sizes.xl, fontWeight: '800', color: G.text, marginBottom: 6 },
  statusBadge:{ alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 3, borderRadius: RADIUS.full },
  statusText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },

  contactBtns: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.xl },
  contactBtn: {
    flex: 1, alignItems: 'center', paddingVertical: SPACING.md,
    backgroundColor: G.g7, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: G.g6,
  },
  contactIcon:  { fontSize: 22, marginBottom: 4 },
  contactLabel: { fontSize: FONTS.sizes.xs, fontWeight: '700', color: G.text },

  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: G.sep,
  },
  rowLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  rowLabel: { fontSize: FONTS.sizes.sm, color: G.muted },
  rowValue: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.text, flex: 2, textAlign: 'right' },

  notesCard: {
    backgroundColor: G.g7, borderRadius: RADIUS.lg, padding: SPACING.md,
    marginTop: SPACING.lg, borderWidth: 1, borderColor: G.g6,
  },
  notesLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  notesLabel: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text },
  notesText:  { fontSize: FONTS.sizes.sm, color: G.muted, lineHeight: 20 },
});

// ── Form modal styles ─────────────────────────────────────────────────────────
export const ms = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet:   { backgroundColor: G.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '92%' },
  handle:  { width: 40, height: 4, backgroundColor: G.sep, borderRadius: 2, alignSelf: 'center', marginTop: 10 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg,
    borderBottomWidth: 1, borderBottomColor: G.sep,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title:    { fontSize: FONTS.sizes.lg, fontWeight: '800', color: G.text },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: G.g7, alignItems: 'center', justifyContent: 'center' },
  closeX:   { fontSize: FONTS.sizes.sm, color: G.muted },

  body:  { padding: SPACING.xl },
  field: { marginBottom: SPACING.md },
  label: { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.text, marginBottom: 6 },
  req:   { color: G.red },

  input: {
    borderWidth: 1.5, borderColor: G.g6, borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    fontSize: FONTS.sizes.base, color: G.text, backgroundColor: G.g7,
  },
  inputMulti: { minHeight: 72, textAlignVertical: 'top', paddingTop: SPACING.sm },

  chipRow:         { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  chip:            { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: G.g6, backgroundColor: G.white },
  chipActive:      { backgroundColor: G.g3, borderColor: G.g3 },
  chipText:        { fontSize: FONTS.sizes.sm, fontWeight: '600', color: G.muted },
  chipTextActive:  { color: G.white },

  footer: {
    flexDirection: 'row', gap: SPACING.md, padding: SPACING.xl,
    borderTopWidth: 1, borderTopColor: G.sep,
  },
  cancelBtn:  { flex: 1, borderWidth: 1, borderColor: G.g6, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center' },
  cancelText: { fontSize: FONTS.sizes.base, fontWeight: '600', color: G.muted },
  saveBtn:    {
    flex: 1, backgroundColor: G.g3, borderRadius: RADIUS.lg,
    paddingVertical: SPACING.md, alignItems: 'center',
    shadowColor: G.g1, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },
  saveText: { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.white },
});