import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../../theme';
import { G } from './theme.js';

export const s = StyleSheet.create({
  root:    { flex: 1 },
  content: { padding: SPACING.lg, paddingBottom: 120 },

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

  syncBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, marginBottom: SPACING.sm,
    backgroundColor: 'rgba(42,157,143,0.07)',
    borderRadius: 12, paddingVertical: 7, paddingHorizontal: 14,
    alignSelf: 'center',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.14)',
  },
  syncText: { fontSize: FONTS.sizes.xs, color: G.g3, fontWeight: '700' },

  onlineBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginBottom: SPACING.sm,
    backgroundColor: 'rgba(42,157,143,0.07)',
    borderRadius: 12, paddingVertical: 7, paddingHorizontal: 14,
    alignSelf: 'center',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.14)',
  },
  onlineText: { fontSize: FONTS.sizes.xs, color: G.g3, fontWeight: '700' },

  // ── Summary pills ──────────────────────────────────────────────────────────
  pills:     { flexDirection: 'row', gap: 10, marginBottom: SPACING.lg },
  pill: {
    flex: 1, borderRadius: 20, overflow: 'hidden',
    shadowColor: '#0A2230',
    shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.22, shadowRadius: 12, elevation: 6,
  },
  pillInner: {
    paddingVertical: 16, paddingHorizontal: 10,
    alignItems: 'center', justifyContent: 'center',
    gap: 4,
  },
  pillCount: { fontSize: 28, fontWeight: '900', letterSpacing: -1, color: '#fff', lineHeight: 30 },
  pillLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: 'rgba(255,255,255,0.75)' },
  pillDivider: { width: 20, height: 2, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', marginTop: 2 },

  // ── Search bar ─────────────────────────────────────────────────────────────
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: G.white, borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 11,
    borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.12)',
    marginBottom: SPACING.md,
    shadowColor: '#0A2230',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: FONTS.sizes.sm, color: G.text, marginLeft: 8 },

  // ── Category filter ────────────────────────────────────────────────────────
  catScroll:     { marginBottom: SPACING.lg },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 22,
    backgroundColor: G.white,
    borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.10)',
    marginRight: SPACING.sm,
    shadowColor: '#0A2230',
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  catChipActive: {
    backgroundColor: G.g2,
    borderColor: G.g2,
    shadowColor: G.g2,
    shadowOpacity: 0.30, shadowRadius: 6, elevation: 4,
  },
  catChipEmoji:  { fontSize: 12 },
  catText:       { fontSize: 12, fontWeight: '700', color: G.muted, letterSpacing: 0.1 },
  catTextActive: { color: G.white },

  // ── List card ──────────────────────────────────────────────────────────────
  listCard: {
    backgroundColor: G.white, borderRadius: 22,
    shadowColor: '#0A2230',
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.09, shadowRadius: 12, elevation: 5,
    overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.07)',
  },
  listHeader: {
    paddingHorizontal: SPACING.lg, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: G.sep,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  listHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listHeaderDot:  { width: 7, height: 7, borderRadius: 4, backgroundColor: G.g3 },
  listTitle:  { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.text, letterSpacing: -0.2 },
  listSubRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  listSub:    { fontSize: FONTS.sizes.xs, color: G.gray, fontWeight: '500' },

  // ── Product row ────────────────────────────────────────────────────────────
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingVertical: 13,
    gap: SPACING.md,
  },
  rowEmoji: {
    width: 46, height: 46, borderRadius: 14,
    backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    borderWidth: 1.5, borderColor: 'rgba(42,157,143,0.10)',
  },
  rowMain:  { flex: 1, minWidth: 0 },
  rowName:  { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.text, marginBottom: 2, letterSpacing: -0.1 },
  rowMeta:  { fontSize: FONTS.sizes.xs, color: G.gray, marginBottom: 5, fontWeight: '500' },
  rowStock: { fontSize: FONTS.sizes.xs, color: G.muted, marginTop: 3, fontWeight: '600' },
  rowRight: { alignItems: 'flex-end', gap: 5, flexShrink: 0 },
  rowPrice: { fontSize: 15, fontWeight: '900', color: G.text, letterSpacing: -0.3 },
  rowActions: { flexDirection: 'row', gap: 4, marginTop: 2 },
  actionBtn: {
    width: 30, height: 30, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: G.g7,
    borderWidth: 1, borderColor: 'rgba(38,70,83,0.08)',
  },

  // ── Pending badge ──────────────────────────────────────────────────────────
  pendingBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    marginHorizontal: SPACING.lg, marginBottom: 8, marginTop: -2,
    backgroundColor: '#FEF3C7', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start',
    borderWidth: 1, borderColor: '#FDE68A',
  },
  pendingText: { fontSize: 10, color: '#92400E', fontWeight: '700' },

  // ── Separator & empty ──────────────────────────────────────────────────────
  sep:       { height: 1, backgroundColor: G.sep, marginHorizontal: SPACING.lg },
  empty:     { paddingVertical: 56, alignItems: 'center', paddingHorizontal: SPACING.xl },
  emptyTitle:{ fontSize: FONTS.sizes.base, fontWeight: '800', color: G.text, marginBottom: 6, letterSpacing: -0.2 },
  emptyText: { fontSize: FONTS.sizes.sm, color: G.gray, textAlign: 'center', lineHeight: 20, fontWeight: '500' },

  // ── FAB ───────────────────────────────────────────────────────────────────
  fab: {
    position: 'absolute', bottom: 90, right: SPACING.lg,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: G.g3,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.45, shadowRadius: 12, elevation: 10,
    borderWidth: 2, borderColor: 'rgba(42,157,143,0.35)',
  },
});

export const sk = StyleSheet.create({
  row:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingVertical: 13, gap: SPACING.md },
  emoji:      { width: 46, height: 46, borderRadius: 14, backgroundColor: G.sep },
  main:       { flex: 1, gap: 7 },
  line1:      { height: 12, width: '68%', backgroundColor: G.sep, borderRadius: 6 },
  line2:      { height: 10, width: '42%', backgroundColor: G.sep, borderRadius: 5 },
  bar:        { height: 6,  width: '88%', backgroundColor: G.sep, borderRadius: 6 },
  right:      { alignItems: 'flex-end', gap: 8 },
  price:      { height: 14, width: 44, backgroundColor: G.sep, borderRadius: 5 },
  badge:      { height: 20, width: 64, backgroundColor: G.sep, borderRadius: 10 },
  headerLine: { height: 12, width: '28%', backgroundColor: G.sep, borderRadius: 5 },
});

export const ms = StyleSheet.create({
  overlay:  { flex: 1, backgroundColor: 'rgba(8,20,26,0.72)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: G.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    height: '92%',
    borderWidth: 1, borderBottomWidth: 0,
    borderColor: 'rgba(42,157,143,0.18)',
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
  headerIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: 'rgba(42,157,143,0.10)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(42,157,143,0.20)',
  },
  title:    { fontSize: FONTS.sizes.lg, fontWeight: '800', color: G.text, letterSpacing: -0.3 },
  closeBtn: {
    width: 34, height: 34, borderRadius: 11,
    backgroundColor: G.g7,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(38,70,83,0.10)',
  },

  body:  { padding: SPACING.xl },
  row2:  { flexDirection: 'row', gap: SPACING.md },
  field: { marginBottom: SPACING.md + 2 },

  sectionDivider: {
    height: 1, backgroundColor: G.sep,
    marginHorizontal: 0, marginBottom: SPACING.md,
  },
  sectionLabel: {
    fontSize: 10, fontWeight: '800', color: G.muted,
    textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 14,
  },

  label: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: G.text, marginBottom: 7 },
  req:   { color: '#E53535' },

  input: {
    borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.15)',
    borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 11,
    fontSize: FONTS.sizes.base, color: G.text,
    backgroundColor: G.g7,
  },
  inputFocused: {
    borderColor: G.g3,
    backgroundColor: G.white,
  },

  catRow:            { flexDirection: 'row', gap: SPACING.sm },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 22, borderWidth: 1.5,
    borderColor: 'rgba(38,70,83,0.12)', backgroundColor: G.white,
  },
  catChipActive:     { backgroundColor: G.g2, borderColor: G.g2 },
  catEmoji:          { fontSize: 14 },
  catChipText:       { fontSize: 12, fontWeight: '700', color: G.muted },
  catChipTextActive: { color: G.white },

  footer: {
    flexDirection: 'row', gap: SPACING.md,
    paddingHorizontal: SPACING.xl, paddingTop: SPACING.md,
    borderTopWidth: 1, borderTopColor: G.sep,
    paddingBottom: 4,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1.5, borderColor: 'rgba(38,70,83,0.15)',
    borderRadius: 16, paddingVertical: 13, alignItems: 'center',
    backgroundColor: G.g7,
  },
  cancelText: { fontSize: FONTS.sizes.base, fontWeight: '700', color: G.muted },

  saveBtn: {
    flex: 2, backgroundColor: G.g3,
    borderRadius: 16, paddingVertical: 13, alignItems: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.30, shadowRadius: 8, elevation: 6,
  },
  saveBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  saveText:     { fontSize: FONTS.sizes.base, fontWeight: '800', color: G.white, letterSpacing: 0.1 },
});