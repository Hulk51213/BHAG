import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemeColors } from '@/constants/colors';
import { Coordinate } from '@/types';
import { ThemedText } from './ThemedText';

interface RunMapViewProps {
  mapRef: any;
  route: Coordinate[];
  coords: { latitude: number; longitude: number }[];
  colors: ThemeColors;
}

export function RunMapView({ colors }: RunMapViewProps) {
  return (
    <View style={[styles.container, { backgroundColor: colors.muted }]}>
      <ThemedText style={{ color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', fontSize: 13 }}>
        Map not available on web
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 200, marginHorizontal: 20, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
