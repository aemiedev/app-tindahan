import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../../theme';

// ── Green palette (matches Dashboard) ─────────────────────────────────────────
export const GRADIENT = {
  hero:   ['#0A4A2A', '#63c522', '#16A34A'],   // deep → vivid green
  button: ['#166534', '#16A34A', '#63c522'],   // button gradient
  accent: ['#22C55E', '#4ADE80'],              // soft accent / tab active
  cardBg: ['#F0FDF4', '#DCFCE7'],              // pale green card background
};

export const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#F0FDF4' },
  scroll: { flexGrow: 1, paddingBottom: 48 },

  // ── Background hero gradient container
  heroBg: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 260,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },

  // ── Decorative circles
  topDecor: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 260,
    overflow: 'hidden',
  },
  circle1: {
    position: 'absolute',
    top: -70, right: -55,
    width: 210, height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  circle2: {
    position: 'absolute',
    top: -110, left: -40,
    width: 180, height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  circle3: {
    position: 'absolute',
    top: 120, right: 20,
    width: 80, height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(74,222,128,0.15)',  // green tint instead of yellow
  },

  // ── Logo area
  logoArea: {
    alignItems: 'center',
    marginTop: 56,
    marginBottom: 28,
  },
  logoBox: {
    width: 80, height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#0A4A2A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 10,
  },
  logoEmoji: { fontSize: 38 },
  appName: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.80)',
    marginTop: 5,
    letterSpacing: 0.3,
  },

  // ── Tab switcher
  tabs: {
    flexDirection: 'row',
    marginHorizontal: SPACING.xl,
    backgroundColor: '#16A34A',
    borderRadius: RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.30)',
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0A4A2A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.20,
    elevation: 4,
  },
  tabText:       { fontSize: FONTS.sizes.sm, fontWeight: '700', color: '#FFFFFF' },
  tabTextActive: { color: '#166534', fontWeight: '800' },

  // ── Card
  card: {
    marginHorizontal: SPACING.xl,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: SPACING.xl,
    shadowColor: '#0A4A2A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },

  // ── Form
  form:      { gap: SPACING.sm },
  formTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  formSub: {
    fontSize: FONTS.sizes.sm,
    color: '#166534',
    marginBottom: SPACING.sm,
    fontWeight: '500',
  },

  // ── Primary button
  primaryBtn: {
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.sm,
    backgroundColor: '#16A34A',         // fallback
    shadowColor: '#0A4A2A',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.40,
    shadowRadius: 10,
    elevation: 6,
    overflow: 'hidden',
  },
  primaryBtnGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  disabledBtn:    { opacity: 0.55 },
  primaryBtnText: {
    fontSize: FONTS.sizes.base,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  // ── Switch row
  switchRow:  { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.md },
  switchText: { fontSize: FONTS.sizes.sm, color: '#888' },
  switchLink: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: '#16A34A' },

  // ── Footer
  footer: {
    fontSize: FONTS.sizes.xs,
    color: '#166534',
    textAlign: 'center',
    marginTop: SPACING.xl,
    marginHorizontal: SPACING.xl,
    lineHeight: 18,
    opacity: 0.75,
  },
});

export const f = StyleSheet.create({
  wrap:  { marginBottom: SPACING.sm },
  label: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: '#040705',
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.base,
    color: '#052E16',
    backgroundColor: '#F0FDF4',
  },
  inputFocused: {
    borderColor: '#16A34A',
    backgroundColor: '#FFFFFF',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
});