import { BlurView } from 'expo-blur';
import React from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
  strong?: boolean;
}

export function GlassCard({ children, style, intensity = 20, strong = false }: GlassCardProps) {
  const colors = useColors();

  if (Platform.OS === 'web') {
    return (
      <View style={[
        styles.base,
        {
          backgroundColor: strong ? colors.glassStrong : colors.glass,
          borderColor: colors.glassBorder,
          borderRadius: colors.radius,
        },
        style,
      ]}>
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.container, { borderRadius: colors.radius }, style]}>
      <BlurView
        intensity={intensity}
        tint={colors.isDark ? 'dark' : 'light'}
        style={[StyleSheet.absoluteFillObject, { borderRadius: colors.radius }]}
      />
      <View style={[
        StyleSheet.absoluteFillObject,
        {
          backgroundColor: strong ? colors.glassStrong : colors.glass,
          borderColor: colors.glassBorder,
          borderWidth: 1,
          borderRadius: colors.radius,
        }
      ]} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  base: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  content: {
    position: 'relative',
  },
});
