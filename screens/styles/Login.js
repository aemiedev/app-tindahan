import { StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../../theme';


// 
  // g1:    '#1B3A45',   // deep steel blue     
  // g2:    '#264653',   // rich steel blue   
  // g3:    '#2A9D8F',   // seafoam green      
  // g4:    '#1F7568',   // deep seafoam    
  // g5:    '#B7E4DC',   // light seafoam tint 
  // g6:    '#EDF7F5',   // soft mint surface
  // g7:    '#FAFAF8',   // warm ivory white    
  // white: '#FFFFFF',
  // text:  '#1A2E35',   // deep blue-black     
  // muted: '#4A6572',   // muted steel        
  // gray:  '#8E9EAB',   // cool gray
  // sep:   '#DFF0ED', 

// ── Green palette (matches Dashboard) ─────────────────────────────────────────
export const GRADIENT = {
  hero:   ['#1B3A45', '#2A9D8F', '#1F7568'],   
  button: ['#1F7568', '#1B3A45', '#2A9D8F'],   
  accent: ['#2A9D8F', '#1F7568'],              
  cardBg: ['#F0FDF4', '#DCFCE7'],            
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
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.93)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.14)',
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
    backgroundColor: '#1F7568',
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
    borderColor: '#B7E4DC',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.base,
    color: '#1A2E35',

  },
  inputFocused: {
    borderColor: '#264653',
    backgroundColor: '#FFFFFF',
    shadowColor: '#264653',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
});