import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface GradientBackgroundProps {
  children: React.ReactNode;
}

export function GradientBackground({ children }: GradientBackgroundProps) {
  const colors = useColors();
  const c1 = colors.background;
  const c2 = colors.surface;

  return (
    <LinearGradient
      colors={[c1, c2, c1]}
      locations={[0, 0.5, 1]}
      style={StyleSheet.absoluteFillObject}
    >
      <View style={[StyleSheet.absoluteFillObject, { pointerEvents: 'box-none' }]}>
        <View style={[styles.accent, { backgroundColor: colors.primary + '15' }]} />
      </View>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  accent: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
  },
});
