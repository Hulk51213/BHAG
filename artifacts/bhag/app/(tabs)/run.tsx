import { Ionicons } from '@expo/vector-icons';
import React, { useState, useRef, useEffect } from 'react';
import {
  View, StyleSheet, TouchableOpacity, ScrollView, TextInput,
  Alert, Platform, PanResponder, Animated, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { useRun } from '@/contexts/RunContext';
import { useColors } from '@/hooks/useColors';
import { ThemedText } from '@/components/ThemedText';
import { GlassCard } from '@/components/GlassCard';
import { GradientBackground } from '@/components/GradientBackground';
import { CountdownOverlay } from '@/components/CountdownOverlay';
import { RunMapView } from '@/components/RunMapView';
import { RunSummaryModal } from '@/components/RunSummaryModal';
import { INTERVAL_TEMPLATES } from '@/constants/data';
import { IntervalSet } from '@/types';

const { width } = Dimensions.get('window');

function formatTimer(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function formatPace(secsPerKm: number) {
  if (secsPerKm === 0 || !isFinite(secsPerKm)) return '--:--';
  const m = Math.floor(secsPerKm / 60);
  const s = Math.round(secsPerKm % 60);
  return `${m}:${String(s).padStart(2,'0')}`;
}

function intervalLabel(type: 'run' | 'rest') {
  return type === 'run' ? 'RUN' : 'REST';
}

export default function RunScreen() {
  const { profile } = useApp();
  const { isRunning, isPaused, session, showCountdown, countdownValue, showSummary, completedRun, startRun, pauseRun, resumeRun, stopRun, dismissSummary } = useRun();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const [goal, setGoal] = useState('5');
  const [surface, setSurface] = useState<'road' | 'trail' | 'treadmill'>('road');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [customIntervals, setCustomIntervals] = useState<IntervalSet[]>([]);
  const [intervalRepeats, setIntervalRepeats] = useState(4);
  const [showMap, setShowMap] = useState(false);
  const [panelIndex, setPanelIndex] = useState(0);
  const mapRef = useRef<any>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : insets.bottom;

  const isComplex = profile?.runScreenMode === 'complex';

  const handleStart = () => {
    let intervals: IntervalSet[] = [];
    let repeats = 1;
    if (selectedTemplate) {
      const tmpl = INTERVAL_TEMPLATES.find(t => t.id === selectedTemplate);
      if (tmpl) { intervals = tmpl.intervals; repeats = tmpl.repeat; }
    } else if (customIntervals.length > 0) {
      intervals = customIntervals;
      repeats = intervalRepeats;
    }
    startRun({
      goal: parseFloat(goal) || 0,
      surface,
      alertKm: profile?.optedInFeatures.includes('alerts') ?? true,
      alertTime: true,
      intervals,
      totalIntervalRepeats: repeats,
    });
  };

  const handleStop = () => {
    Alert.alert('Stop Run', 'End your run and save it?', [
      { text: 'Keep Running', style: 'cancel' },
      { text: 'End Run', style: 'destructive', onPress: stopRun },
    ]);
  };

  const route = session?.route ?? [];
  const coords = route.map(p => ({ latitude: p.latitude, longitude: p.longitude }));

  useEffect(() => {
    if (Platform.OS !== 'web' && session && route.length > 0 && mapRef.current) {
      const last = route[route.length - 1];
      mapRef.current.animateToRegion?.({
        latitude: last.latitude, longitude: last.longitude,
        latitudeDelta: 0.005, longitudeDelta: 0.005,
      }, 1000);
    }
  }, [session?.route.length]);

  const currentInterval = session?.intervals[session.currentIntervalIndex];

  if (!isRunning && !showSummary) {
    return (
      <GradientBackground>
        <ScrollView
          contentContainerStyle={{ paddingTop: topPadding + 20, paddingBottom: bottomPadding + 100, paddingHorizontal: 20 }}
          showsVerticalScrollIndicator={false}
        >
          <ThemedText type="title" style={{ marginBottom: 20 }}>New Run</ThemedText>

          <GlassCard style={styles.setupCard}>
            <ThemedText style={styles.setupLabel}>Goal Distance (km)</ThemedText>
            <TextInput
              value={goal}
              onChangeText={setGoal}
              keyboardType="decimal-pad"
              style={[styles.goalInput, { color: colors.foreground, fontSize: 42, fontFamily: 'Outfit_700Bold' }]}
              placeholderTextColor={colors.mutedForeground}
            />
            <View style={styles.quickGoals}>
              {['3', '5', '10', '21.1', '42.2'].map(g => (
                <TouchableOpacity key={g} onPress={() => setGoal(g)} style={[styles.quickGoalBtn, { backgroundColor: goal === g ? colors.primary : colors.muted }]}>
                  <ThemedText style={{ fontSize: 13, color: goal === g ? colors.primaryForeground : colors.foreground, fontFamily: 'Outfit_600SemiBold' }}>{g}</ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          <GlassCard style={styles.setupCard}>
            <ThemedText style={styles.setupLabel}>Surface</ThemedText>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              {(['road', 'trail', 'treadmill'] as const).map(s => (
                <TouchableOpacity key={s} onPress={() => setSurface(s)} activeOpacity={0.75}
                  style={[styles.surfaceBtn, { backgroundColor: surface === s ? colors.primary : colors.muted }]}
                >
                  <Ionicons
                    name={s === 'road' ? 'car' : s === 'trail' ? 'leaf' : 'fitness'}
                    size={16} color={surface === s ? colors.primaryForeground : colors.mutedForeground}
                  />
                  <ThemedText style={{ fontSize: 13, color: surface === s ? colors.primaryForeground : colors.foreground, fontFamily: 'Outfit_600SemiBold', marginLeft: 6, textTransform: 'capitalize' }}>
                    {s}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          <GlassCard style={styles.setupCard}>
            <ThemedText style={styles.setupLabel}>Interval Template (optional)</ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
              <View style={{ flexDirection: 'row', gap: 10, paddingBottom: 4 }}>
                <TouchableOpacity onPress={() => setSelectedTemplate(null)}
                  style={[styles.tmplBtn, { backgroundColor: selectedTemplate === null ? colors.primary : colors.muted }]}>
                  <ThemedText style={{ fontSize: 12, color: selectedTemplate === null ? colors.primaryForeground : colors.foreground, fontFamily: 'Outfit_600SemiBold' }}>None</ThemedText>
                </TouchableOpacity>
                {INTERVAL_TEMPLATES.map(t => (
                  <TouchableOpacity key={t.id} onPress={() => setSelectedTemplate(t.id)}
                    style={[styles.tmplBtn, { backgroundColor: selectedTemplate === t.id ? colors.primary : colors.muted }]}>
                    <ThemedText style={{ fontSize: 12, color: selectedTemplate === t.id ? colors.primaryForeground : colors.foreground, fontFamily: 'Outfit_600SemiBold' }}>{t.name}</ThemedText>
                    <ThemedText style={{ fontSize: 10, color: selectedTemplate === t.id ? colors.primaryForeground + 'B0' : colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginTop: 2 }}>{t.level}</ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </GlassCard>

          <TouchableOpacity
            onPress={handleStart}
            style={[styles.startBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.88}
          >
            <Ionicons name="play-circle" size={30} color={colors.primaryForeground} />
            <ThemedText style={{ color: colors.primaryForeground, fontFamily: 'Outfit_700Bold', fontSize: 20, marginLeft: 14 }}>
              Start Run
            </ThemedText>
          </TouchableOpacity>
        </ScrollView>
        <CountdownOverlay visible={showCountdown} value={countdownValue} />
      </GradientBackground>
    );
  }

  if (isRunning && session) {
    const progress = session.goal > 0 ? Math.min(1, session.distance / session.goal) : 0;
    const intervalProgress = currentInterval
      ? Math.max(0, 1 - session.intervalTimeLeft / currentInterval.duration)
      : 0;

    return (
      <GradientBackground>
        <View style={{ flex: 1, paddingTop: topPadding, paddingBottom: bottomPadding + 30 }}>
          {profile?.optedInFeatures.includes('map') && showMap && Platform.OS !== 'web' && (
            <RunMapView mapRef={mapRef} route={route} coords={coords} colors={colors} />
          )}

          <View style={{ flex: 1, paddingHorizontal: 20 }}>
            {session.goal > 0 && (
              <View style={{ marginTop: 16, marginBottom: 8 }}>
                <View style={[styles.goalBar, { backgroundColor: colors.muted }]}>
                  <View style={[styles.goalFill, { backgroundColor: colors.primary, width: `${progress * 100}%` as unknown as number }]} />
                </View>
                <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginTop: 4 }}>
                  {session.distance.toFixed(2)} / {session.goal} km
                </ThemedText>
              </View>
            )}

            <View style={styles.mainMetric}>
              <ThemedText style={{ fontSize: 72, fontFamily: 'Outfit_700Bold', color: colors.foreground, lineHeight: 82 }}>
                {session.distance.toFixed(2)}
              </ThemedText>
              <ThemedText style={{ fontSize: 18, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>km</ThemedText>
            </View>

            <ThemedText style={{ fontSize: 42, fontFamily: 'Outfit_600SemiBold', color: colors.foreground, textAlign: 'center', marginBottom: 8 }}>
              {formatTimer(session.duration)}
            </ThemedText>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <ThemedText style={{ fontSize: 22, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{formatPace(session.currentPace)}</ThemedText>
                <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>min/km</ThemedText>
              </View>
              <View style={styles.metricItem}>
                <ThemedText style={{ fontSize: 22, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{session.calories}</ThemedText>
                <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>kcal</ThemedText>
              </View>
              {isComplex && (
                <View style={styles.metricItem}>
                  <ThemedText style={{ fontSize: 22, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{session.splits.length}</ThemedText>
                  <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>splits</ThemedText>
                </View>
              )}
            </View>

            {session.intervalMode && currentInterval && (
              <GlassCard style={[styles.intervalCard, { borderColor: currentInterval.type === 'run' ? colors.primary : colors.success }]}>
                <ThemedText style={{ fontSize: 13, fontFamily: 'Outfit_700Bold', color: currentInterval.type === 'run' ? colors.primary : colors.success, letterSpacing: 2 }}>
                  {intervalLabel(currentInterval.type)}
                </ThemedText>
                <ThemedText style={{ fontSize: 36, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>
                  {session.intervalTimeLeft}s
                </ThemedText>
                <View style={[styles.intervalBar, { backgroundColor: colors.muted }]}>
                  <View style={[styles.intervalFill, { backgroundColor: currentInterval.type === 'run' ? colors.primary : colors.success, width: `${intervalProgress * 100}%` as unknown as number }]} />
                </View>
                <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
                  Rep {session.currentIntervalRepeat + 1} / {session.totalIntervalRepeats}
                </ThemedText>
              </GlassCard>
            )}

            {isPaused && (
              <GlassCard style={styles.pausedBadge}>
                <Ionicons name="pause-circle" size={20} color={colors.warning} />
                <ThemedText style={{ color: colors.warning, fontFamily: 'Outfit_600SemiBold', marginLeft: 8 }}>Auto-paused</ThemedText>
              </GlassCard>
            )}
          </View>

          <View style={[styles.controls, { paddingHorizontal: 20 }]}>
            {profile?.optedInFeatures.includes('map') && Platform.OS !== 'web' && (
              <TouchableOpacity
                onPress={() => setShowMap(v => !v)}
                style={[styles.controlBtn, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}
                activeOpacity={0.75}
              >
                <Ionicons name={showMap ? 'map' : 'map-outline'} size={24} color={colors.foreground} />
              </TouchableOpacity>
            )}

            {isPaused ? (
              <TouchableOpacity
                onPress={resumeRun}
                style={[styles.mainControl, { backgroundColor: colors.success }]}
                activeOpacity={0.88}
              >
                <Ionicons name="play" size={36} color="#fff" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={pauseRun}
                style={[styles.mainControl, { backgroundColor: colors.warning }]}
                activeOpacity={0.88}
              >
                <Ionicons name="pause" size={36} color="#fff" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleStop}
              style={[styles.controlBtn, { backgroundColor: colors.destructive + '30', borderColor: colors.destructive + '60' }]}
              activeOpacity={0.75}
            >
              <Ionicons name="stop" size={24} color={colors.destructive} />
            </TouchableOpacity>
          </View>
        </View>
        <CountdownOverlay visible={showCountdown} value={countdownValue} />
      </GradientBackground>
    );
  }

  return (
    <>
      <RunSummaryModal visible={showSummary} session={completedRun} onClose={dismissSummary} />
    </>
  );
}

const styles = StyleSheet.create({
  setupCard: { padding: 16, marginBottom: 14 },
  setupLabel: { fontSize: 12, color: '#888', fontFamily: 'Outfit_400Regular', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 } as any,
  goalInput: { textAlign: 'center', paddingVertical: 8, width: '100%' },
  quickGoals: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' },
  quickGoalBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  surfaceBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12 },
  tmplBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, minWidth: 90, alignItems: 'center' },
  startBtn: { height: 62, borderRadius: 31, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  mapContainer: { height: 200, overflow: 'hidden', marginHorizontal: 20, borderRadius: 16, marginBottom: 0 },
  mainMetric: { alignItems: 'center', justifyContent: 'flex-end', paddingVertical: 12 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 4, marginBottom: 12 },
  metricItem: { alignItems: 'center' },
  goalBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  goalFill: { height: '100%', borderRadius: 3 },
  intervalCard: { padding: 16, alignItems: 'center', borderWidth: 1.5, marginBottom: 10 },
  intervalBar: { width: '100%', height: 4, borderRadius: 2, overflow: 'hidden', marginVertical: 8 },
  intervalFill: { height: '100%', borderRadius: 2 },
  pausedBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, marginBottom: 8 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, paddingBottom: 10 },
  mainControl: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  controlBtn: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
