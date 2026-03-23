import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  StatusBar, Platform, ActivityIndicator, Alert, KeyboardAvoidingView, Image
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
// import ReportsScreen from './screens/ReportsScreen';

import { LinearGradient } from 'expo-linear-gradient';
import NetInfo from '@react-native-community/netinfo';

// ── NEW: Store imports ─────────────────────────────────────────────────────────
import { boot, teardown, setOnline } from './store/TindaStore';

// ── Ivory & Seafoam palette ────────────────────────────────────────────────────
const G = {
  g1:    '#1B3A45',
  g2:    '#264653',
  g3:    '#2A9D8F',
  g4:    '#1F7568',
  g5:    '#B7E4DC',
  g6:    '#EDF7F5',
  g7:    '#FAFAF8',
  white: '#FFFFFF',
  text:  '#1A2E35',
  muted: '#4A6572',
  gray:  '#8E9EAB',
  sep:   '#DFF0ED',
};

const TABS = [
  { id: 'dashboard',  label: 'Home',      icon: 'home-outline',        iconActive: 'home'        },
  { id: 'inventory',  label: 'Inventory', icon: 'calendar-outline',    iconActive: 'calendar'    },
  { id: 'sales',      label: 'Sales',     icon: 'trending-up-outline', iconActive: 'trending-up' },
  { id: 'suppliers',  label: 'Suppliers', icon: 'car-outline',         iconActive: 'car'         },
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
      {/* ── Logo + Name ── */}
      <View style={h.brand}>
        <Image
          source={require('./screens/assets/adaptive-icon.png')}
          style={h.logo}
        />
        <Text style={h.appName}>Tindahero</Text>
      </View>

      <View style={h.right}>
        <TouchableOpacity onPress={confirmLogout} activeOpacity={0.8}>
          <LinearGradient colors={[G.g1, G.g2]} style={h.avatar}>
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
      <View style={a.loadingLogo}>
        <Image
          source={require('./screens/assets/adaptive-icon.png')}
          style={{ width: 90, height: 90 }}
        />
      </View>
      <Text style={{ paddingTop: 10, color: G.white, fontWeight: '700' }}>Tindahero</Text>
      <ActivityIndicator color={G.white} size="large" style={{ marginTop: 24 }} />
      <Text style={a.loadingText}>Loading...</Text>
    </LinearGradient>
  );
}

// ── Main app ───────────────────────────────────────────────────────────────────
function MainApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user, logout } = useAuth();

  // ── Boot the store as soon as we have a logged-in user ───────────────────
  // boot() reads AsyncStorage immediately (paints cached data in ~50ms),
  // then fires a background Firebase sync — no blocking, no loading screen.
  useEffect(() => {
    if (user?.uid) {
      boot(user.uid);
    }
  }, [user?.uid]);

  // ── Single global NetInfo listener ───────────────────────────────────────
  // Replaces the per-screen NetInfo listeners in Dashboard/Sales/Inventory.
  // When back online, the store automatically re-syncs and flushes pending ops.
  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      const connected = !!(state.isConnected && state.isInternetReachable !== false);
      setOnline(connected);
    });
    return () => unsub();
  }, []);

  const screens = {
    dashboard: <DashboardScreen />,
    inventory: <InventoryScreen />,
    sales:     <SalesScreen />,
    suppliers: <SuppliersScreen />,
  };

  return (
    <SafeAreaView style={a.root}>
      <StatusBar barStyle="dark-content" backgroundColor={G.g7} />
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

  // ── Tear down the store when user logs out ───────────────────────────────
  // Clears all in-memory data so the next user starts clean.
  useEffect(() => {
    if (!user) {
      teardown();
    }
  }, [user]);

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
  root:    { flex: 1, backgroundColor: G.g7 },
  content: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingLogo: {
    width: 100, height: 100, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: G.g1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
    backgroundColor: '#ece5e5',
  },
  loadingText: {
    marginTop: 12, fontSize: FONTS.sizes.sm,
    color: G.white, fontWeight: '600',
  },
});

const h = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: G.g7,
    shadowColor: G.g2,
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, elevation: 3,
  },
  brand:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo:    { width: 35, height: 35 },
  appName: { fontSize: FONTS.sizes.lg, fontWeight: '900', color: G.text, letterSpacing: 0.2 },
  right:   { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar:  { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: G.white },
});

const tb = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: G.g7,
    borderTopWidth: 1, borderTopColor: G.sep,
    paddingBottom: Platform.OS === 'ios' ? 16 : 8,
    paddingTop: 8, paddingHorizontal: 4,
    shadowColor: G.g2,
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