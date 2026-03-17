import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../../theme';

export const s = StyleSheet.create({
  root:        { flex: 1, backgroundColor: COLORS.gray50 },
  content:     { padding: SPACING.lg, paddingBottom: 100 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, fontSize: FONTS.sizes.sm, color: COLORS.gray400 },

  // Greeting
  greeting:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.lg },
  greetSub:  { fontSize: FONTS.sizes.sm, color: COLORS.gray400, fontWeight: '500' },
  greetName: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.gray900, letterSpacing: -0.5 },
  dateBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.white, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.gray200 },
  dateText:  { fontSize: FONTS.sizes.xs, fontWeight: '600', color: COLORS.gray600 },

  // Hero card
  heroCard:       { backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: SPACING.xl, marginBottom: SPACING.md, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 },
  heroLeft:       { flex: 1 },
  heroLabel:      { fontSize: FONTS.sizes.sm, color: 'rgba(255,255,255,0.75)', marginBottom: 4 },
  heroValue:      { fontSize: 34, fontWeight: '800', color: COLORS.white, letterSpacing: -1, marginBottom: SPACING.sm },
  heroBadge:      { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start', paddingHorizontal: SPACING.sm, paddingVertical: 4, borderRadius: RADIUS.full },
  heroBadgeText:  { fontSize: FONTS.sizes.xs, color: COLORS.white, fontWeight: '600' },
  heroRight:      { alignItems: 'flex-end', gap: 4 },
  heroSparkLabel: { fontSize: 9, color: 'rgba(255,255,255,0.6)', fontWeight: '600' },

  // Stat cards
  statsGrid: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  statCard:  { flex: 1, borderRadius: RADIUS.xl, padding: SPACING.md, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 4, elevation: 3 },
  statTop:   { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  statLabel: { fontSize: FONTS.sizes.xs, fontWeight: '600' },
  statValue: { fontSize: FONTS.sizes.xl, fontWeight: '800', marginBottom: 2 },
  statSub:   { fontSize: FONTS.sizes.xs },

  // Generic card
  card:         { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.md, marginTop: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 2 },
  sectionRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionLeft:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.gray900 },
  seeAll:       { fontSize: FONTS.sizes.xs, fontWeight: '700', color: COLORS.primary },

  // Alerts
  alertRow:   { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm, padding: SPACING.md, borderRadius: RADIUS.lg, marginBottom: SPACING.sm, borderLeftWidth: 3 },
  alertTitle: { fontSize: FONTS.sizes.sm, fontWeight: '700', marginBottom: 2 },
  alertSub:   { fontSize: FONTS.sizes.xs, lineHeight: 16 },

  // Best seller
  bestSellerCard:     { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.xl, padding: SPACING.xl, marginBottom: SPACING.md, marginTop: SPACING.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderColor: COLORS.primary + '30' },
  bestSellerLeft:     { flex: 1 },
  bestSellerBadgeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  bestSellerBadge:    { fontSize: FONTS.sizes.xs, fontWeight: '700', color: '#92400E' },
  bestSellerName:     { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.gray900, marginBottom: 4 },
  bestSellerMeta:     { fontSize: FONTS.sizes.sm, color: COLORS.gray600 },

  // Recent sales
  saleRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, gap: SPACING.md },
  saleRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.gray50 },
  saleIconWrap:  { width: 38, height: 38, borderRadius: RADIUS.md, backgroundColor: COLORS.gray50, alignItems: 'center', justifyContent: 'center' },
  saleInfo:      { flex: 1 },
  saleName:      { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray800 },
  saleMeta:      { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 1 },
  saleTotal:     { fontSize: FONTS.sizes.sm, fontWeight: '800', color: COLORS.gray800 },

  // Low stock
  stockRow:   { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.sm, gap: SPACING.md },
  stockInfo:  { flex: 1 },
  stockName:  { fontSize: FONTS.sizes.sm, fontWeight: '700', color: COLORS.gray800, marginBottom: 5 },
  stockBarBg: { height: 5, backgroundColor: COLORS.gray100, borderRadius: 3, overflow: 'hidden' },
  stockBar:   { height: 5, borderRadius: 3 },
  stockQty:   { fontSize: FONTS.sizes.xs, fontWeight: '700', minWidth: 48, textAlign: 'right' },

  // Empty state
  emptyRow:  { alignItems: 'center', paddingVertical: SPACING.xl, gap: SPACING.sm },
  emptyText: { fontSize: FONTS.sizes.sm, color: COLORS.gray400 },

  // Summary footer
  summaryFooter:  { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: SPACING.lg, flexDirection: 'row', alignItems: 'center', marginTop: SPACING.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 2 },
  summaryItem:    { flex: 1, alignItems: 'center' },
  summaryVal:     { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.gray900 },
  summaryLbl:     { fontSize: FONTS.sizes.xs, color: COLORS.gray400, marginTop: 1 },
  summaryDivider: { width: 1, height: 30, backgroundColor: COLORS.gray100 },
});

export const sp = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 28 },
  col:  { flex: 1, justifyContent: 'flex-end' },
  bar:  { width: '100%', borderRadius: 2 },
});