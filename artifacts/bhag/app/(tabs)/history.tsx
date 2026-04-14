import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { useColors } from '@/hooks/useColors';
import { ThemedText } from '@/components/ThemedText';
import { GlassCard } from '@/components/GlassCard';
import { GradientBackground } from '@/components/GradientBackground';
import { Run } from '@/types';

function formatDuration(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2,'0')}m`;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function formatPace(secsPerKm: number) {
  if (secsPerKm === 0) return '--:--';
  const m = Math.floor(secsPerKm / 60);
  const s = Math.round(secsPerKm % 60);
  return `${m}:${String(s).padStart(2,'0')}`;
}

function getWeekLabel(date: Date) {
  const month = date.toLocaleString('en', { month: 'long' });
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const weekNum = Math.ceil(dayOfYear / 7);
  const monthWeek = Math.ceil(date.getDate() / 7);
  return `${month} · Week ${monthWeek}`;
}

interface RunGroup {
  weekLabel: string;
  weekKey: string;
  runs: Run[];
  totalDistance: number;
  totalCalories: number;
}

export default function HistoryScreen() {
  const { runHistory, deleteRun } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : insets.bottom;

  const groups: RunGroup[] = useMemo(() => {
    const map: Map<string, RunGroup> = new Map();
    for (const run of runHistory) {
      const date = new Date(run.date);
      const weekLabel = getWeekLabel(date);
      const year = date.getFullYear();
      const weekKey = `${year}-${weekLabel}`;
      if (!map.has(weekKey)) {
        map.set(weekKey, { weekLabel, weekKey, runs: [], totalDistance: 0, totalCalories: 0 });
      }
      const g = map.get(weekKey)!;
      g.runs.push(run);
      g.totalDistance += run.distance;
      g.totalCalories += run.calories;
    }
    return Array.from(map.values());
  }, [runHistory]);

  const handleDeleteRun = (run: Run) => {
    Alert.alert('Delete Run', 'Remove this run from your history?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteRun(run.id) },
    ]);
  };

  const totalDistance = runHistory.reduce((a, r) => a + r.distance, 0);
  const totalRuns = runHistory.length;
  const totalCalories = runHistory.reduce((a, r) => a + r.calories, 0);

  const renderRun = ({ item: run }: { item: Run }) => (
    <TouchableOpacity
      onLongPress={() => handleDeleteRun(run)}
      activeOpacity={0.85}
    >
      <GlassCard style={styles.runCard}>
        <View style={styles.runHeader}>
          <View style={[styles.runIcon, { backgroundColor: run.goalReached ? colors.success + '25' : colors.primary + '20' }]}>
            <Ionicons name="footsteps" size={20} color={run.goalReached ? colors.success : colors.primary} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <ThemedText style={{ fontFamily: 'Outfit_600SemiBold', fontSize: 15, color: colors.foreground }}>
              {new Date(run.date).toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' })}
            </ThemedText>
            <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginTop: 2 }}>
              {new Date(run.date).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })} · {run.surface}
            </ThemedText>
          </View>
          {run.goalReached && (
            <View style={[styles.goalBadge, { backgroundColor: colors.success + '25' }]}>
              <ThemedText style={{ fontSize: 11, color: colors.success, fontFamily: 'Outfit_600SemiBold' }}>GOAL</ThemedText>
            </View>
          )}
        </View>
        <View style={styles.runStats}>
          <View style={styles.runStat}>
            <ThemedText style={{ fontSize: 20, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{run.distance.toFixed(2)}</ThemedText>
            <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>km</ThemedText>
          </View>
          <View style={styles.runStat}>
            <ThemedText style={{ fontSize: 20, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{formatDuration(run.duration)}</ThemedText>
            <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>time</ThemedText>
          </View>
          <View style={styles.runStat}>
            <ThemedText style={{ fontSize: 20, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{formatPace(run.pace)}</ThemedText>
            <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>min/km</ThemedText>
          </View>
          <View style={styles.runStat}>
            <ThemedText style={{ fontSize: 20, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{run.calories}</ThemedText>
            <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>kcal</ThemedText>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );

  const renderGroup = ({ item: group }: { item: RunGroup }) => (
    <View style={{ marginBottom: 8 }}>
      <View style={styles.groupHeader}>
        <ThemedText style={{ fontSize: 16, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{group.weekLabel}</ThemedText>
        <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
          {group.totalDistance.toFixed(1)} km · {group.runs.length} runs · {group.totalCalories} kcal
        </ThemedText>
      </View>
      {group.runs.map(run => renderRun({ item: run }))}
    </View>
  );

  return (
    <GradientBackground>
      <FlatList
        data={groups}
        keyExtractor={g => g.weekKey}
        renderItem={renderGroup}
        scrollEnabled={!!groups.length}
        contentContainerStyle={{ paddingTop: topPadding + 20, paddingBottom: bottomPadding + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <ThemedText type="title" style={{ marginBottom: 16 }}>Run History</ThemedText>
            {totalRuns > 0 && (
              <GlassCard style={styles.totalsCard} strong>
                <View style={styles.totalItem}>
                  <ThemedText style={{ fontSize: 24, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{totalRuns}</ThemedText>
                  <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>total runs</ThemedText>
                </View>
                <View style={styles.totalItem}>
                  <ThemedText style={{ fontSize: 24, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{totalDistance.toFixed(1)}</ThemedText>
                  <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>total km</ThemedText>
                </View>
                <View style={styles.totalItem}>
                  <ThemedText style={{ fontSize: 24, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{totalCalories}</ThemedText>
                  <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>total kcal</ThemedText>
                </View>
              </GlassCard>
            )}
          </>
        }
        ListEmptyComponent={
          <GlassCard style={styles.emptyCard}>
            <Ionicons name="timer-outline" size={40} color={colors.mutedForeground} />
            <ThemedText style={{ fontSize: 16, color: colors.foreground, fontFamily: 'Outfit_600SemiBold', marginTop: 12, textAlign: 'center' }}>
              No runs logged yet
            </ThemedText>
            <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginTop: 6, textAlign: 'center' }}>
              Complete a run to see it here. Long-press any run to delete it.
            </ThemedText>
          </GlassCard>
        }
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  totalsCard: { flexDirection: 'row', justifyContent: 'space-around', padding: 16, marginBottom: 20 },
  totalItem: { alignItems: 'center' },
  groupHeader: { marginBottom: 10 },
  runCard: { padding: 14, marginBottom: 10 },
  runHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  runIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  runStats: { flexDirection: 'row', justifyContent: 'space-between' },
  runStat: { alignItems: 'center' },
  goalBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  emptyCard: { padding: 40, alignItems: 'center' },
});
