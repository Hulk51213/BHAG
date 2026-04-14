import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface ThemedTextProps {
  children: React.ReactNode;
  style?: TextStyle | TextStyle[];
  type?: 'default' | 'title' | 'subtitle' | 'muted' | 'primary' | 'mono';
  numberOfLines?: number;
}

export function ThemedText({ children, style, type = 'default', numberOfLines }: ThemedTextProps) {
  const colors = useColors();

  const typeStyle: TextStyle = (() => {
    switch (type) {
      case 'title': return { fontSize: 28, fontWeight: '700' as const, color: colors.foreground, fontFamily: 'Outfit_700Bold' };
      case 'subtitle': return { fontSize: 18, fontWeight: '600' as const, color: colors.foreground, fontFamily: 'Outfit_600SemiBold' };
      case 'muted': return { fontSize: 14, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' };
      case 'primary': return { fontSize: 16, fontWeight: '600' as const, color: colors.primary, fontFamily: 'Outfit_600SemiBold' };
      case 'mono': return { fontSize: 14, color: colors.foreground, fontFamily: 'Outfit_400Regular', letterSpacing: 1 };
      default: return { fontSize: 15, color: colors.foreground, fontFamily: 'Outfit_400Regular' };
    }
  })();

  return (
    <Text style={[typeStyle, style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}
