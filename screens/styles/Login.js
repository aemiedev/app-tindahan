import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../../theme';

// ── Gradient palette (use with expo-linear-gradient or react-native-linear-gradient)
// Primary gradient:  ['#C0392B', '#E74C3C', '#E8621A', '#F39C12']
// Warm overlay:      ['#FF6B35', '#F7931E']
// Card tint:         ['#FFF8F5', '#FFF2EB']

export const GRADIENT = {
  hero:    ['#B5261E', '#D84315', '#E8621A'],   // deep crimson → ember orange
  button:  ['#D84315', '#E8621A', '#F4A426'],   // button gradient
  accent:  ['#FF8C42', '#FFB347'],              // soft accent / tab active
  cardBg:  ['#FFF9F5', '#FFF3EC'],              // warm card background
};

export const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#FDF4EE' },
  scroll: { flexGrow: 1, paddingBottom: 48 },

  // ── Background hero gradient container (wrap with LinearGradient)
  heroBg: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 260,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },

  // ── Decorative circles over the hero gradient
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
    backgroundColor: 'rgba(255,200,100,0.15)',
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
    shadowColor: '#B5261E',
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
    backgroundColor: 'rgb(255, 145, 0)',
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
    shadowColor: '#B5261E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.20,
    elevation: 4,
  },
  tabText:       { fontSize: FONTS.sizes.sm, fontWeight: '700', color: '#FFFFFF' },
  tabTextActive: { color: '#C0392B', fontWeight: '800' },

  // ── Card
  card: {
    marginHorizontal: SPACING.xl,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: SPACING.xl,
    shadowColor: '#8B1A1A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#FDE8DF',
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
    color: '#B06040',
    marginBottom: SPACING.sm,
    fontWeight: '500',
  },

  // ── Primary button (wrap with LinearGradient for full gradient)
  primaryBtn: {
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.sm,
    backgroundColor: '#D84315',         // fallback if no LinearGradient
    shadowColor: '#C0392B',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.40,
    shadowRadius: 10,
    elevation: 6,
    overflow: 'hidden',
  },
  // Inner gradient layer (position absolute inside button, use LinearGradient)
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
  switchLink: { fontSize: FONTS.sizes.sm, fontWeight: '700', color: '#D84315' },

  // ── Footer
  footer: {
    fontSize: FONTS.sizes.xs,
    color: '#B06040',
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
    color: '#4A1A0A',
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#F0D4C8',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.base,
    color: '#2D1008',
    backgroundColor: '#FFF8F5',
  },
  inputFocused: {
    borderColor: '#D84315',
    backgroundColor: '#FFFFFF',
    shadowColor: '#D84315',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
});