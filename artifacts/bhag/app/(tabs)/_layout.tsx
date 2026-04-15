import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Tabs, usePathname, router } from 'expo-router';
import React, { useRef } from 'react';
import {
  Platform, StyleSheet, View, TouchableOpacity,
  Animated, PanResponder, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { useColors } from '@/hooks/useColors';
import { ThemedText } from '@/components/ThemedText';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TAB_DEFS = [
  { name: 'index', icon: 'home', label: 'Home' },
  { name: 'run', icon: 'play-circle', label: 'Run' },
  { name: 'history', icon: 'time', label: 'History' },
  { name: 'plans', icon: 'calendar', label: 'Plans' },
  { name: 'profile', icon: 'person', label: 'Profile' },
] as const;

const ROUTES = ['/(tabs)/', '/(tabs)/run', '/(tabs)/history', '/(tabs)/plans', '/(tabs)/profile'];

function OrbitalHub() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const currentIndex = ROUTES.findIndex(r => {
    if (r === '/(tabs)/') return pathname === '/' || pathname === '/index';
    return pathname.includes(r.replace('/(tabs)', ''));
  });
  const active = Math.max(0, currentIndex);

  return (
    <View style={[styles.orbitalContainer, { paddingBottom: insets.bottom + 8, backgroundColor: 'transparent' }]}>
      <BlurView intensity={60} tint={colors.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: colors.surface + 'CC', borderTopWidth: 1, borderTopColor: colors.border }]} />
      <View style={styles.orbitalRow}>
        {TAB_DEFS.map((tab, i) => {
          const isActive = i === active;
          return (
            <TouchableOpacity
              key={tab.name}
              onPress={() => router.push(ROUTES[i] as any)}
              style={styles.orbitalItem}
              activeOpacity={0.7}
            >
              <View style={[styles.orbitalIconWrap, isActive && { backgroundColor: colors.primary + '25' }]}>
                <Ionicons name={tab.icon as any} size={isActive ? 26 : 22} color={isActive ? colors.primary : colors.mutedForeground} />
              </View>
              {isActive && (
                <ThemedText style={{ fontSize: 10, color: colors.primary, fontFamily: 'Outfit_600SemiBold', marginTop: 2 }}>
                  {tab.label}
                </ThemedText>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function VerticalRail() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const currentIndex = ROUTES.findIndex(r => {
    if (r === '/(tabs)/') return pathname === '/' || pathname === '/index';
    return pathname.includes(r.replace('/(tabs)', ''));
  });
  const active = Math.max(0, currentIndex);

  return (
    <View style={[styles.railContainer, { top: insets.top + 60, backgroundColor: colors.surface + 'E8', borderColor: colors.border }]}>
      {TAB_DEFS.map((tab, i) => {
        const isActive = i === active;
        return (
          <TouchableOpacity
            key={tab.name}
            onPress={() => router.push(ROUTES[i] as any)}
            style={[styles.railItem, isActive && { backgroundColor: colors.primary + '20' }]}
            activeOpacity={0.7}
          >
            <Ionicons name={tab.icon as any} size={22} color={isActive ? colors.primary : colors.mutedForeground} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function TopCapsule() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  const currentIndex = ROUTES.findIndex(r => {
    if (r === '/(tabs)/') return pathname === '/' || pathname === '/index';
    return pathname.includes(r.replace('/(tabs)', ''));
  });
  const active = Math.max(0, currentIndex);

  return (
    <View style={[styles.capsuleContainer, { top: insets.top + 10 }]}>
      <BlurView intensity={60} tint={colors.isDark ? 'dark' : 'light'} style={[StyleSheet.absoluteFillObject, { borderRadius: 30 }]} />
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: colors.surface + 'CC', borderRadius: 30, borderWidth: 1, borderColor: colors.border }]} />
      <View style={styles.capsuleRow}>
        {TAB_DEFS.map((tab, i) => {
          const isActive = i === active;
          return (
            <TouchableOpacity
              key={tab.name}
              onPress={() => router.push(ROUTES[i] as any)}
              style={[styles.capsuleItem, isActive && { backgroundColor: colors.primary + '25', borderRadius: 20 }]}
              activeOpacity={0.7}
            >
              <Ionicons name={tab.icon as any} size={20} color={isActive ? colors.primary : colors.mutedForeground} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  const { profile } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const navMode = profile?.navMode ?? 'orbital';
  const isIOS = Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';

  if (!isWeb && navMode === 'gesture') {
    return (
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' },
        }}
      >
        {TAB_DEFS.map(tab => (
          <Tabs.Screen key={tab.name} name={tab.name} />
        ))}
      </Tabs>
    );
  }

  if (!isWeb && (navMode === 'orbital' || navMode === 'rail' || navMode === 'capsule')) {
    return (
      <>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: { display: 'none' },
          }}
        >
          {TAB_DEFS.map(tab => (
            <Tabs.Screen key={tab.name} name={tab.name} />
          ))}
        </Tabs>
        {navMode === 'orbital' && <OrbitalHub />}
        {navMode === 'rail' && <VerticalRail />}
        {navMode === 'capsule' && <TopCapsule />}
      </>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: isIOS ? 'transparent' : colors.background,
          borderTopWidth: 0,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={80}
              tint={colors.isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surface + 'F5', borderTopWidth: 1, borderTopColor: colors.border }]} />
          ),
        tabBarLabelStyle: {
          fontFamily: 'Outfit_600SemiBold',
          fontSize: 11,
        },
      }}
    >
      {TAB_DEFS.map(tab => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.label,
            tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon as any} size={size} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  orbitalContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  orbitalRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingTop: 10,
    paddingHorizontal: 10,
  },
  orbitalItem: {
    alignItems: 'center',
    paddingBottom: 4,
    minWidth: 52,
  },
  orbitalIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  railContainer: {
    position: 'absolute',
    left: 12,
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 4,
    borderWidth: 1,
    zIndex: 100,
  },
  railItem: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capsuleContainer: {
    position: 'absolute',
    alignSelf: 'center',
    borderRadius: 30,
    overflow: 'hidden',
    zIndex: 100,
  },
  capsuleRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 2,
    alignItems: 'center',
  },
  capsuleItem: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
