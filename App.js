import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  StatusBar, Platform, ActivityIndicator, Alert,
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

const TABS = [
  { id: 'dashboard',  label: 'Home',      icon: 'home-outline',         iconActive: 'home'              },
  { id: 'inventory',  label: 'Inventory', icon: 'calendar-outline',     iconActive: 'calendar'          },
  { id: 'sales',      label: 'Sales',     icon: 'trending-up-outline',  iconActive: 'trending-up'       },
  { id: 'suppliers',  label: 'Suppliers', icon: 'car-outline',          iconActive: 'car'               },
  { id: 'reports',    label: 'Reports',   icon: 'bar-chart-outline',    iconActive: 'bar-chart'         },
];

function AppHeader({ activeTab, user, onLogout }) {
  const labels = {
    dashboard: 'Dashboard', inventory: 'Inventory',
    sales: 'Sales', suppliers: 'Suppliers', reports: 'Reports',
  };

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
      <View style={h.left}>
        <View style={h.logoWrap}>
          <Text style={h.logoEmoji}>🛍️</Text>
        </View>
        <View>
          <Text style={h.appName}>TindaHero</Text>
          <Text style={h.pageName}>{labels[activeTab]}</Text>
        </View>
      </View>
      <View style={h.right}>
        <TouchableOpacity style={h.iconBtn}>
          <Text style={h.iconEmoji}>🔔</Text>
          <View style={h.notifDot} />
        </TouchableOpacity>
        <TouchableOpacity onPress={confirmLogout} style={h.avatar}>
          <Text style={h.avatarText}>
            {user?.displayName ? user.displayName[0].toUpperCase() : user?.email?.[0].toUpperCase() || '?'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function TabBar({ active, onSelect }) {
  return (
    <View style={tb.bar}>
      {TABS.map(tab => {
        const isActive = active === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={[tb.tab, isActive && tb.tabActive]}
            onPress={() => onSelect(tab.id)}
            activeOpacity={0.7}>
            <View style={tb.tabInner}>
              {isActive && <View style={tb.activeIndicator} />}
              <Ionicons
                name={isActive ? tab.iconActive : tab.icon}
                size={24}
                color={isActive ? COLORS.primary : COLORS.gray400}
              />
              <Text style={[tb.label, isActive && tb.labelActive]}>{tab.label}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function LoadingScreen() {
  return (
    <View style={a.loading}>
      <View style={a.loadingLogo}>
        <Text style={{ fontSize: 44 }}>🛍️</Text>
      </View>
      <ActivityIndicator color={COLORS.primary} size="large" style={{ marginTop: 24 }} />
      <Text style={a.loadingText}>Loading your tindahan…</Text>
    </View>
  );
}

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
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <AppHeader activeTab={activeTab} user={user} onLogout={logout} />
      <View style={a.content}>
        {screens[activeTab]}
      </View>
      <TabBar active={activeTab} onSelect={setActiveTab} />
    </SafeAreaView>
  );
}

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

const a = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.white },
  content: { flex: 1, backgroundColor: COLORS.gray50 },
  loading: {
    flex: 1, backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
  },
  loadingLogo: {
    width: 90, height: 90, borderRadius: 24,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  loadingText: {
    marginTop: 12, fontSize: FONTS.sizes.sm,
    color: COLORS.gray400, fontWeight: '500',
  },
});

const h = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.gray100,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 3,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  logoWrap: {
    width: 38, height: 38, borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  logoEmoji: { fontSize: 18 },
  appName: { fontSize: FONTS.sizes.base, fontWeight: '800', color: COLORS.gray900, letterSpacing: -0.3 },
  pageName: { fontSize: FONTS.sizes.xs, color: COLORS.gray400 },
  right: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  iconBtn: { position: 'relative', padding: 2 },
  iconEmoji: { fontSize: 20 },
  notifDot: {
    position: 'absolute', top: 0, right: 0,
    width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.rose,
    borderWidth: 1.5, borderColor: COLORS.white,
  },
  avatar: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: FONTS.sizes.sm, fontWeight: '800', color: COLORS.white },
});

const tb = StyleSheet.create({
  bar: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    borderTopWidth: 1, borderTopColor: COLORS.gray100,
    paddingBottom: Platform.OS === 'ios' ? 16 : 8,
    paddingTop: 8, paddingHorizontal: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.06, elevation: 8,
  },
  tab: { flex: 1, alignItems: 'center' },
  tabActive: {},
  tabInner: { alignItems: 'center', position: 'relative', paddingTop: 4 },
  activeIndicator: {
    position: 'absolute', top: -8, width: 24, height: 3,
    backgroundColor: COLORS.primary, borderRadius: RADIUS.full,
  },
  icon: {},
  iconActive: {},
  label: { fontSize: 9, fontWeight: '600', color: COLORS.gray400 },
  labelActive: { color: COLORS.primary, fontWeight: '800' },
  badge: {
    position: 'absolute', top: -4, right: -10,
    backgroundColor: COLORS.rose, borderRadius: RADIUS.full,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3, borderWidth: 1.5, borderColor: COLORS.white,
  },
  badgeText: { fontSize: 8, fontWeight: '800', color: COLORS.white },
});

registerRootComponent(App);