import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { ScrollView, View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { useColors } from '@/hooks/useColors';
import { ThemedText } from '@/components/ThemedText';
import { GlassCard } from '@/components/GlassCard';
import { GradientBackground } from '@/components/GradientBackground';
import { ProgressRing } from '@/components/ProgressRing';
import { INACTIVITY_INSULTS } from '@/constants/data';

function formatTime(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getWeekDates() {
  const days = [];
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + 1);
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    days.push(d);
  }
  return days;
}

export default function HomeScreen() {
  const { profile, runHistory, plans } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const activePlan = plans.find(p => p.status === 'active');
  const weeklyRuns = useMemo(() => {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
    weekStart.setHours(0, 0, 0, 0);
    return runHistory.filter(r => new Date(r.date) >= weekStart);
  }, [runHistory]);

  const weeklyDistance = weeklyRuns.reduce((a, r) => a + r.distance, 0);
  const weekTarget = profile?.weeklyRunTarget ?? 3;
  const weekRunsProgress = Math.min(1, weeklyRuns.length / weekTarget);

  const streak = profile?.currentStreak ?? 0;
  const inactivity = profile?.inactivityCount ?? 0;
  const weekDates = getWeekDates();
  const today = new Date();

  const insultMessage = inactivity > 0 && inactivity <= 365
    ? INACTIVITY_INSULTS[Math.min(inactivity - 1, INACTIVITY_INSULTS.length - 1)]
        .replace('{day}', String(inactivity))
    : null;

  const levelLabel = profile
    ? (profile.fitnessLevel.charAt(0).toUpperCase() + profile.fitnessLevel.slice(1))
    : 'Beginner';
  const xpProgress = profile ? Math.min(1, (profile.xpPoints % 500) / 500) : 0;
  const recentRun = runHistory[0];

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <GradientBackground>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: topPadding + 20, paddingBottom: bottomPadding + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <ThemedText style={{ fontSize: 15, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
              {getGreeting()},
            </ThemedText>
            <ThemedText style={{ fontSize: 26, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>
              {profile?.name || 'Runner'}
            </ThemedText>
            <View style={styles.levelRow}>
              <View style={[styles.levelBadge, { backgroundColor: colors.primary + '20' }]}>
                <ThemedText style={{ fontSize: 12, color: colors.primary, fontFamily: 'Outfit_600SemiBold' }}>
                  {levelLabel}
                </ThemedText>
              </View>
              <View style={[styles.xpBar, { backgroundColor: colors.muted }]}>
                <View style={[styles.xpFill, { backgroundColor: colors.primary, width: `${xpProgress * 100}%` as unknown as number }]} />
              </View>
              <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
                {profile?.xpPoints ?? 0} XP
              </ThemedText>
            </View>
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} activeOpacity={0.8}>
            <View style={[styles.avatar, { backgroundColor: colors.primary + '30', borderColor: colors.primary }]}>
              <Ionicons name="person" size={26} color={colors.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {!!insultMessage && (
          <GlassCard style={[styles.insultCard, { borderColor: colors.warning + '40' }]}>
            <Ionicons name="alarm" size={18} color={colors.warning} />
            <ThemedText style={{ flex: 1, fontSize: 13, color: colors.foreground, fontFamily: 'Outfit_400Regular', marginLeft: 10, lineHeight: 20 }}>
              {insultMessage}
            </ThemedText>
          </GlassCard>
        )}

        <TouchableOpacity
          onPress={() => router.push('/(tabs)/run')}
          activeOpacity={0.88}
          style={[styles.startBtn, { backgroundColor: colors.primary }]}
        >
          <Ionicons name="play-circle" size={28} color={colors.primaryForeground} />
          <ThemedText style={{ color: colors.primaryForeground, fontFamily: 'Outfit_700Bold', fontSize: 19, marginLeft: 12 }}>
            Start a Run
          </ThemedText>
        </TouchableOpacity>

        <View style={styles.weekStrip}>
          {weekDates.map((d, i) => {
            const isToday = d.toDateString() === today.toDateString();
            const hasRun = runHistory.some(r => new Date(r.date).toDateString() === d.toDateString());
            return (
              <View key={i} style={styles.dayDot}>
                <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
                  {['M','T','W','T','F','S','S'][i]}
                </ThemedText>
                <View style={[styles.dayCircle, {
                  backgroundColor: hasRun ? colors.primary : isToday ? colors.primary + '30' : colors.muted,
                  borderColor: isToday ? colors.primary : 'transparent',
                  borderWidth: isToday ? 1.5 : 0,
                }]}>
                  {hasRun && <Ionicons name="checkmark" size={10} color={colors.primaryForeground} />}
                </View>
                <ThemedText style={{ fontSize: 10, color: isToday ? colors.primary : colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
                  {d.getDate()}
                </ThemedText>
              </View>
            );
          })}
        </View>

        <View style={styles.statsRow}>
          <GlassCard style={[styles.statCard, { flex: 1 }]}>
            <ProgressRing progress={weekRunsProgress} size={78} strokeWidth={6}>
              <ThemedText style={{ fontSize: 18, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>
                {weeklyRuns.length}
              </ThemedText>
            </ProgressRing>
            <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginTop: 8, textAlign: 'center' }}>
              Runs /{weekTarget}
            </ThemedText>
          </GlassCard>

          <GlassCard style={[styles.statCard, { flex: 1 }]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.success + '20' }]}>
              <Ionicons name="flame" size={24} color={colors.success} />
            </View>
            <ThemedText style={{ fontSize: 24, fontFamily: 'Outfit_700Bold', color: colors.foreground, marginTop: 6 }}>
              {streak}
            </ThemedText>
            <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', textAlign: 'center' }}>
              Day Streak
            </ThemedText>
          </GlassCard>

          <GlassCard style={[styles.statCard, { flex: 1 }]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="location" size={24} color={colors.primary} />
            </View>
            <ThemedText style={{ fontSize: 22, fontFamily: 'Outfit_700Bold', color: colors.foreground, marginTop: 6 }}>
              {weeklyDistance.toFixed(1)}
            </ThemedText>
            <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', textAlign: 'center' }}>
              km this week
            </ThemedText>
          </GlassCard>
        </View>

        {activePlan && (
          <TouchableOpacity onPress={() => router.push('/(tabs)/plans')} activeOpacity={0.85}>
            <GlassCard style={styles.planCard} strong>
              <View style={styles.planHeader}>
                <View style={[styles.iconCircle, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="calendar" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>Active Plan</ThemedText>
                  <ThemedText style={{ fontSize: 15, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{activePlan.name}</ThemedText>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
              </View>
              <View style={[styles.planProgress, { backgroundColor: colors.muted }]}>
                <View style={[styles.planProgressFill, {
                  backgroundColor: colors.primary,
                  width: `${Math.min(100, (activePlan.schedule.filter(s => s.completed).length / Math.max(1, activePlan.schedule.length)) * 100)}%` as unknown as number,
                }]} />
              </View>
              <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 6, fontFamily: 'Outfit_400Regular' }}>
                {activePlan.schedule.filter(s => s.completed).length} / {activePlan.schedule.length} sessions
              </ThemedText>
            </GlassCard>
          </TouchableOpacity>
        )}

        {recentRun && (
          <GlassCard style={styles.recentRun}>
            <View style={styles.recentHeader}>
              <ThemedText style={{ fontFamily: 'Outfit_600SemiBold', fontSize: 15, color: colors.foreground }}>Last Run</ThemedText>
              <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
                {new Date(recentRun.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
              </ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: 24, marginTop: 12 }}>
              <View>
                <ThemedText style={{ fontSize: 22, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{recentRun.distance.toFixed(2)}</ThemedText>
                <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>km</ThemedText>
              </View>
              <View>
                <ThemedText style={{ fontSize: 22, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{formatTime(recentRun.duration)}</ThemedText>
                <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>time</ThemedText>
              </View>
              <View>
                <ThemedText style={{ fontSize: 22, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{recentRun.calories}</ThemedText>
                <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>kcal</ThemedText>
              </View>
            </View>
          </GlassCard>
        )}

        {runHistory.length === 0 && (
          <GlassCard style={styles.emptyCard}>
            <Ionicons name="footsteps" size={36} color={colors.mutedForeground} />
            <ThemedText style={{ fontSize: 16, color: colors.foreground, fontFamily: 'Outfit_600SemiBold', marginTop: 12, textAlign: 'center' }}>
              No runs yet
            </ThemedText>
            <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginTop: 6, textAlign: 'center' }}>
              Hit Start a Run to log your first one.
            </ThemedText>
          </GlassCard>
        )}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  levelBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  xpBar: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  xpFill: { height: '100%', borderRadius: 2 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  insultCard: { padding: 14, marginBottom: 14, flexDirection: 'row', alignItems: 'center' },
  startBtn: { height: 60, borderRadius: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  weekStrip: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  dayDot: { alignItems: 'center', gap: 5 },
  dayCircle: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: { alignItems: 'center', padding: 14 },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  planCard: { padding: 16, marginBottom: 16 },
  planHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  planProgress: { height: 4, borderRadius: 2, overflow: 'hidden' },
  planProgressFill: { height: '100%', borderRadius: 2 },
  recentRun: { padding: 16, marginBottom: 16 },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  emptyCard: { padding: 32, alignItems: 'center', marginBottom: 16 },
});
