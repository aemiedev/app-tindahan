import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';

// ── Card wrapper ──────────────────────────────────────────────────────────────
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ── Section header ─────────────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, action, onAction }) {
  return (
    <View style={styles.sectionHeader}>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      </View>
      {action ? (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// ── Status badge ───────────────────────────────────────────────────────────────
const STATUS = {
  'In Stock':     { bg: COLORS.emeraldLight, text: '#065F46' },
  'Low Stock':    { bg: COLORS.primaryLight, text: '#92400E' },
  'Out of Stock': { bg: COLORS.roseLight,    text: '#9F1239' },
  'Active':       { bg: COLORS.emeraldLight, text: '#065F46' },
  'Inactive':     { bg: COLORS.gray100,      text: COLORS.gray500 },
  'Cash':         { bg: COLORS.primaryLight, text: '#92400E' },
  'GCash':        { bg: COLORS.blueLight,    text: '#1D4ED8' },
  'Maya':         { bg: '#D1FAE5',           text: '#065F46' },
};

export function Badge({ label }) {
  const s = STATUS[label] || { bg: COLORS.gray100, text: COLORS.gray600 };
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeText, { color: s.text }]}>{label}</Text>
    </View>
  );
}

// ── Mini progress bar ──────────────────────────────────────────────────────────
export function MiniBar({ value, max, color }) {
  const pct = Math.min(Math.round((Math.max(value, 0) / Math.max(max, 1)) * 100), 100);
  return (
    <View style={styles.barBg}>
      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

// ── Avatar circle ──────────────────────────────────────────────────────────────
export function Avatar({ letter, size = 36, bg = COLORS.primary }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{letter}</Text>
    </View>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────
export function Divider() {
  return <View style={styles.divider} />;
}

// ── Page title ─────────────────────────────────────────────────────────────────
export function PageTitle({ title, subtitle }) {
  return (
    <View style={styles.pageTitle}>
      <Text style={styles.pageTitleText}>{title}</Text>
      {subtitle ? <Text style={styles.pageTitleSub}>{subtitle}</Text> : null}
    </View>
  );
}

// ── Empty state ────────────────────────────────────────────────────────────────
export function EmptyState({ emoji, message }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>{emoji}</Text>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.base,
    fontWeight: '700',
    color: COLORS.gray800,
  },
  sectionSub: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.gray400,
    marginTop: 2,
  },
  sectionAction: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    color: COLORS.primary,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  barBg: {
    width: '100%',
    height: 5,
    backgroundColor: COLORS.gray100,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginTop: 4,
  },
  barFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray100,
    marginVertical: SPACING.sm,
  },
  pageTitle: {
    marginBottom: SPACING.lg,
  },
  pageTitleText: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
    color: COLORS.gray900,
    letterSpacing: -0.5,
  },
  pageTitleSub: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray500,
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.gray400,
  },
});
