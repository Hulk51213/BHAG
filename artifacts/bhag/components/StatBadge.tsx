import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { ThemedText } from './ThemedText';
import { GlassCard } from './GlassCard';
import { useColors } from '@/hooks/useColors';

interface StatBadgeProps {
  label: string;
  value: string;
  unit?: string;
  style?: ViewStyle;
  size?: 'sm' | 'md' | 'lg';
}

export function StatBadge({ label, value, unit, style, size = 'md' }: StatBadgeProps) {
  const colors = useColors();
  const valueSize = size === 'lg' ? 36 : size === 'md' ? 26 : 18;
  const labelSize = size === 'lg' ? 12 : 11;

  return (
    <GlassCard style={[styles.container, style]}>
      <View style={styles.inner}>
        <ThemedText style={{ fontSize: labelSize, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', textTransform: 'uppercase', letterSpacing: 1 }}>
          {label}
        </ThemedText>
        <View style={styles.valueRow}>
          <ThemedText style={{ fontSize: valueSize, fontWeight: '700', color: colors.foreground, fontFamily: 'Outfit_700Bold' }}>
            {value}
          </ThemedText>
          {unit && (
            <ThemedText style={{ fontSize: valueSize * 0.5, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginLeft: 3, marginBottom: 4, alignSelf: 'flex-end' }}>
              {unit}
            </ThemedText>
          )}
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14 },
  inner: { alignItems: 'flex-start' },
  valueRow: { flexDirection: 'row', alignItems: 'flex-end' },
});
