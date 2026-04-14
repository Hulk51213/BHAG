import React from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { ThemeColors } from '@/constants/colors';
import { Coordinate } from '@/types';

interface RunMapViewProps {
  mapRef: React.RefObject<MapView>;
  route: Coordinate[];
  coords: { latitude: number; longitude: number }[];
  colors: ThemeColors;
}

export function RunMapView({ mapRef, route, coords, colors }: RunMapViewProps) {
  return (
    <View style={styles.mapContainer}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_DEFAULT}
        style={StyleSheet.absoluteFillObject}
        initialRegion={route.length > 0 ? {
          latitude: route[0].latitude, longitude: route[0].longitude,
          latitudeDelta: 0.01, longitudeDelta: 0.01,
        } : undefined}
        mapType="standard"
        showsUserLocation
      >
        {coords.length > 1 && (
          <Polyline coordinates={coords} strokeColor={colors.primary} strokeWidth={4} />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: { height: 200, overflow: 'hidden', marginHorizontal: 20, borderRadius: 16 },
});
