import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../../theme';

export const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: COLORS.gray50 },
  content: { padding: SPACING.lg, paddingBottom: 120 },

  // Banners
  offlineBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FEF3C7', borderRadius: RADIUS.md, padding: SPACING.sm, marginBottom: SPACING.md, borderWidth: 1, borderColor: '#FCD34D' },
  offlineText:   { fontSize: FONTS.sizes.xs, fontWeight: '600', color: '#92400E', flex: 1 },
  syncBanner:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: SPACING.sm },
  syncText:      { fontSize: FONTS.sizes.xs, color: COLORS.gray400, fontWeight: '500' },
  onlineBanner:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginBottom: SPACING.sm },
  onlineText:    { fontSize: FONTS.sizes.xs, color: COLORS.emerald, fontWeight: '600' },

  // Summary pills
  pills:     { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  pill:      { flex: 1, borderRadius: RADIUS.md, padding: SPACING.sm, alignItems: 'center' },
  pillCount: { fontSize: FONTS.sizes.xl, fontWeight: '800' },
  pillLabel: { fontSize: FONTS.sizes.xs, fontWeight: '600', marginTop: 1 },

  // Search bar
  searchBar:   { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderWidth: 1, borderColor: COLORS.gray200, marginBottom: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, elevation: 1 },
  searchInput: { flex: 1, fontSize: FONTS.sizes.sm, color: COLORS.gray800 },

  // Category filter
  catScroll:     { marginBottom: SPACING.lg },
  catChip:       { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.full, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.gray200, marginRight: SPACING.sm },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catChipEmoji:  { fontSize: 12 },
  catText:       { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray600 },
  catTextActive: { color: COLORS.white },

  // List card
  listCard:   { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 2, overflow: 'hidden' },
  listHeader: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.gray100, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listTitle:  { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray700 },
  listSubRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  listSub:    { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },

  // Product row
  row:        { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  rowEmoji:   { width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: '#FFFBEB', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  rowMain:    { flex: 1, minWidth: 0 },
  rowName:    { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray800, marginBottom: 1 },
  rowMeta:    { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginBottom: 4 },
  rowStock:   { fontSize: FONTS.sizes.xs, color: COLORS.gray500, marginTop: 2 },
  rowRight:   { alignItems: 'flex-end', gap: 3, flexShrink: 0 },
  rowPrice:   { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.gray800 },
  rowActions: { flexDirection: 'row', gap: 2 },
  actionBtn:  { padding: 4 },

  // Pending badge
  pendingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginHorizontal: SPACING.lg, marginBottom: SPACING.sm, backgroundColor: '#FEF3C7', borderRadius: RADIUS.sm, paddingHorizontal: SPACING.sm, paddingVertical: 2, alignSelf: 'flex-start' },
  pendingText:  { fontSize: FONTS.sizes.xs, color: '#92400E', fontWeight: '600' },

  // Separator & empty state
  sep:       { height: 1, backgroundColor: COLORS.gray50, marginHorizontal: SPACING.lg },
  empty:     { paddingVertical: 50, alignItems: 'center', paddingHorizontal: SPACING.xl },
  emptyTitle:{ fontSize: FONTS.sizes.base, fontWeight: '700', color: COLORS.gray700, marginBottom: 4 },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.gray400, textAlign: 'center' },

  // FAB
  fab: { position: 'absolute', bottom: 90, right: SPACING.lg, width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 6 },
});

export const sk = StyleSheet.create({
  row:        { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  emoji:      { width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: COLORS.gray100 },
  main:       { flex: 1, gap: 6 },
  line1:      { height: 12, width: '70%', backgroundColor: COLORS.gray100, borderRadius: 4 },
  line2:      { height: 10, width: '45%', backgroundColor: COLORS.gray100, borderRadius: 4 },
  bar:        { height: 5,  width: '90%', backgroundColor: COLORS.gray100, borderRadius: 4 },
  right:      { alignItems: 'flex-end', gap: 6 },
  price:      { height: 14, width: 40, backgroundColor: COLORS.gray100, borderRadius: 4 },
  badge:      { height: 18, width: 60, backgroundColor: COLORS.gray100, borderRadius: 9 },
  headerLine: { height: 12, width: '30%', backgroundColor: COLORS.gray100, borderRadius: 4 },
});

export const ms = StyleSheet.create({
  overlay:          { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet:            { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '92%' },
  handle:           { width: 40, height: 4, backgroundColor: COLORS.gray200, borderRadius: 2, alignSelf: 'center', marginTop: 10 },
  header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.xl, paddingVertical: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.gray100 },
  headerLeft:       { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title:            { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.gray900 },
  closeBtn:         { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.gray100, alignItems: 'center', justifyContent: 'center' },
  body:             { padding: SPACING.xl },
  row2:             { flexDirection: 'row', gap: SPACING.md },
  field:            { marginBottom: SPACING.md },
  label:            { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray700, marginBottom: 6 },
  req:              { color: COLORS.rose },
  input:            { borderWidth: 1.5, borderColor: COLORS.gray200, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, fontSize: FONTS.sizes.base, color: COLORS.gray800, backgroundColor: COLORS.gray50 },
  catRow:           { flexDirection: 'row', gap: SPACING.sm },
  catChip:          { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.gray200, backgroundColor: COLORS.white },
  catChipActive:    { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catEmoji:         { fontSize: 14 },
  catChipText:      { fontSize: FONTS.sizes.sm, fontWeight: '600', color: COLORS.gray600 },
  catChipTextActive:{ color: COLORS.white },
  footer:           { flexDirection: 'row', gap: SPACING.md, padding: SPACING.xl, borderTopWidth: 1, borderTopColor: COLORS.gray100 },
  cancelBtn:        { flex: 1, borderWidth: 1, borderColor: COLORS.gray200, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center' },
  cancelText:       { fontSize: FONTS.sizes.base, fontWeight: '600', color: COLORS.gray600 },
  saveBtn:          { flex: 1, backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: SPACING.md, alignItems: 'center' },
  saveBtnInner:     { flexDirection: 'row', alignItems: 'center', gap: 6 },
  saveText:         { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.white },
});