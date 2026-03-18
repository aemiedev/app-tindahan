import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  StatusBar, Platform, ActivityIndicator, Alert, KeyboardAvoidingView,
} from 'react-native';
import { registerRootComponent } from 'expo';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, RADIUS, SPACING } from './theme';
import { AuthProvider, useAuth } from './AuthContext';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import InventoryScreen from './screens/InventoryScreen';
import SalesScreen from './screens/SalesScreen';
import SuppliersScreen from './screens/SuppliersScreen';
import ReportsScreen from './screens/ReportsScreen';
import { LinearGradient } from 'expo-linear-gradient';

// ── Green palette ──────────────────────────────────────────────────────────────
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
  gray:  '#6B7280',
  sep:   '#E5E5EA',
};

const TABS = [
  { id: 'dashboard',  label: 'Home',      icon: 'home-outline',        iconActive: 'home'        },
  { id: 'inventory',  label: 'Inventory', icon: 'calendar-outline',    iconActive: 'calendar'    },
  { id: 'sales',      label: 'Sales',     icon: 'trending-up-outline', iconActive: 'trending-up' },
  { id: 'suppliers',  label: 'Suppliers', icon: 'car-outline',         iconActive: 'car'         },
  { id: 'reports',    label: 'Reports',   icon: 'bar-chart-outline',   iconActive: 'bar-chart'   },
];

// ── Header ─────────────────────────────────────────────────────────────────────
function AppHeader({ user, onLogout }) {
  const confirmLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: onLogout },
      ]
    );
  };

  return (
    <View style={h.bar}>
      <View style={h.right}>
        <TouchableOpacity onPress={confirmLogout} activeOpacity={0.8}>
          <LinearGradient colors={[G.g2, G.g3]} style={h.avatar}>
            <Text style={h.avatarText}>
              {user?.displayName ? user.displayName[0].toUpperCase() : user?.email?.[0].toUpperCase() || '?'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Tab bar ────────────────────────────────────────────────────────────────────
function TabBar({ active, onSelect }) {
  return (
    <View style={tb.bar}>
      {TABS.map(tab => {
        const isActive = active === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={tb.tab}
            onPress={() => onSelect(tab.id)}
            activeOpacity={0.7}>
            <View style={tb.tabInner}>
              {isActive && <View style={tb.activeIndicator} />}
              <Ionicons
                name={isActive ? tab.iconActive : tab.icon}
                size={24}
                color={isActive ? G.g3 : G.gray}
              />
              <Text style={[tb.label, isActive && tb.labelActive]}>{tab.label}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ── Loading screen ─────────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <LinearGradient colors={[G.g1, G.g2, G.g3]} style={a.loading}>
      <LinearGradient colors={[G.g3, G.g4]} style={a.loadingLogo}>
        <Text style={{ fontSize: 44 }}>🛍️</Text>
      </LinearGradient>
      <ActivityIndicator color={G.g5} size="large" style={{ marginTop: 24 }} />
      <Text style={a.loadingText}>Loading your tindahan…</Text>
    </LinearGradient>
  );
}

// ── Main app ───────────────────────────────────────────────────────────────────
function MainApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, logout } = useAuth();

  const screens = {
    dashboard: <DashboardScreen />,
    inventory: <InventoryScreen />,
    sales:     <SalesScreen />,
    suppliers: <SuppliersScreen />,
    reports:   <ReportsScreen />,
  };

  return (
    <SafeAreaView style={a.root}>
      <StatusBar barStyle="dark-content" backgroundColor={G.white} />
      <AppHeader user={user} onLogout={logout} />
      <KeyboardAvoidingView
        style={a.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        {screens[activeTab]}
      </KeyboardAvoidingView>
      <TabBar active={activeTab} onSelect={setActiveTab} />
    </SafeAreaView>
  );
}

// ── Root navigator ─────────────────────────────────────────────────────────────
function RootNavigator() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user)   return <LoginScreen />;
  return <MainApp />;
}

function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const a = StyleSheet.create({
  root:    { flex: 1, backgroundColor: G.white },
  content: { flex: 1},

  loading: {
    flex: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  loadingLogo: {
    width: 90, height: 90, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  loadingText: {
    marginTop: 12, fontSize: FONTS.sizes.sm,
    color: G.g5, fontWeight: '600',
  },
});

const h = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: G.white,
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, elevation: 3,
  },
  right: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.white },
});

const tb = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: G.white,
    borderTopWidth: 1, borderTopColor: G.g6,
    paddingBottom: Platform.OS === 'ios' ? 16 : 8,
    paddingTop: 8, paddingHorizontal: 4,
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: -1 }, shadowOpacity: 0.06, elevation: 8,
  },
  tab:      { flex: 1, alignItems: 'center' },
  tabInner: { alignItems: 'center', position: 'relative', paddingTop: 4 },
  activeIndicator: {
    position: 'absolute', top: -8,
    width: 24, height: 3,
    backgroundColor: G.g3, borderRadius: RADIUS.full,
  },
  label:       { fontSize: 9, fontWeight: '600', color: G.gray, marginTop: 2 },
  labelActive: { color: G.g3, fontWeight: '800' },
});

registerRootComponent(App);