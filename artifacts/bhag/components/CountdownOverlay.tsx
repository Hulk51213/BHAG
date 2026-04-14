import React, { useEffect, useRef } from 'react';
import { Modal, View, StyleSheet, Animated } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { ThemedText } from './ThemedText';

interface CountdownOverlayProps {
  visible: boolean;
  value: number;
}

export function CountdownOverlay({ visible, value }: CountdownOverlayProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1.5)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      scale.setValue(1.5);
      opacity.setValue(0);
      Animated.parallel([
        Animated.timing(scale, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, value]);

  return (
    <Modal visible={visible} transparent animationType="none">
      <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
        <Animated.View style={{ transform: [{ scale }], opacity }}>
          {value > 0 ? (
            <ThemedText style={{ fontSize: 100, fontFamily: 'Outfit_700Bold', color: colors.primary }}>
              {value}
            </ThemedText>
          ) : (
            <ThemedText style={{ fontSize: 60, fontFamily: 'Outfit_700Bold', color: colors.success, letterSpacing: 2 }}>
              GO!
            </ThemedText>
          )}
        </Animated.View>
        <ThemedText type="muted" style={{ marginTop: 16 }}>Get ready...</ThemedText>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
