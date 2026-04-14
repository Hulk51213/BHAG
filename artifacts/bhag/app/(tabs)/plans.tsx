import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  View, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Platform, Modal, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { useColors } from '@/hooks/useColors';
import { ThemedText } from '@/components/ThemedText';
import { GlassCard } from '@/components/GlassCard';
import { GradientBackground } from '@/components/GradientBackground';
import { TrainingPlan, PlanSession, PlanStatus } from '@/types';
import { PLAN_CANCELLED_INSULTS } from '@/constants/data';

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function generateAutoSchedule(goalKm: number, startKm: number, weeks: number, days: number[]): PlanSession[] {
  const sessions: PlanSession[] = [];
  const weeklyIncrease = (goalKm - startKm) / weeks;
  let sessionId = 0;
  for (let week = 0; week < weeks; week++) {
    const weekTarget = startKm + weeklyIncrease * (week + 1);
    const perSession = weekTarget / days.length;
    for (const day of days) {
      sessions.push({
        week: week + 1, day: sessionId + 1, dayOfWeek: day, type: 'run',
        targetDistance: parseFloat(perSession.toFixed(2)),
        completed: false, completedAt: null,
      });
      sessionId++;
    }
    const restDays = [0,1,2,3,4,5,6].filter(d => !days.includes(d));
    for (const d of restDays.slice(0, 2)) {
      sessions.push({
        week: week + 1, day: sessionId + 1, dayOfWeek: d, type: 'rest',
        targetDistance: 0, completed: false, completedAt: null,
      });
      sessionId++;
    }
  }
  return sessions;
}

function PlanCard({ plan, onComplete, onCancel, onDelete }: {
  plan: TrainingPlan;
  onComplete?: () => void;
  onCancel?: () => void;
  onDelete?: () => void;
}) {
  const colors = useColors();
  const completed = plan.schedule.filter(s => s.completed && s.type === 'run').length;
  const total = plan.schedule.filter(s => s.type === 'run').length;
  const progress = total > 0 ? completed / total : 0;

  const statusColor = plan.status === 'active' ? colors.primary
    : plan.status === 'completed' ? colors.success
    : colors.mutedForeground;

  return (
    <GlassCard style={[styles.planCard, plan.status === 'active' && { borderColor: colors.primary, borderWidth: 1.5 }]}>
      <View style={styles.planTop}>
        <View style={{ flex: 1 }}>
          <ThemedText style={{ fontFamily: 'Outfit_700Bold', fontSize: 16, color: colors.foreground }}>{plan.name}</ThemedText>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <ThemedText style={{ fontSize: 12, color: statusColor, fontFamily: 'Outfit_600SemiBold', textTransform: 'capitalize' }}>{plan.status}</ThemedText>
            <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
              {' · '}{plan.goalDistance} km goal
            </ThemedText>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <ThemedText style={{ fontSize: 20, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{Math.round(progress * 100)}%</ThemedText>
          <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>{completed}/{total} sessions</ThemedText>
        </View>
      </View>

      <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
        <View style={[styles.progressFill, { backgroundColor: statusColor, width: `${progress * 100}%` as unknown as number }]} />
      </View>

      {plan.status === 'active' && (
        <View style={styles.planActions}>
          <TouchableOpacity onPress={onComplete} style={[styles.actionBtn, { backgroundColor: colors.success + '25' }]} activeOpacity={0.75}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <ThemedText style={{ fontSize: 13, color: colors.success, fontFamily: 'Outfit_600SemiBold', marginLeft: 6 }}>Complete Session</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity onPress={onCancel} style={[styles.actionBtn, { backgroundColor: colors.destructive + '15' }]} activeOpacity={0.75}>
            <Ionicons name="close-circle" size={16} color={colors.destructive} />
          </TouchableOpacity>
        </View>
      )}
      {plan.status !== 'active' && (
        <TouchableOpacity onPress={onDelete} activeOpacity={0.75} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      )}
    </GlassCard>
  );
}

export default function PlansScreen() {
  const { plans, addPlan, updatePlan, deletePlan, getActivePlan, profile } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [showCreate, setShowCreate] = useState(false);
  const [planName, setPlanName] = useState('');
  const [goalKm, setGoalKm] = useState('10');
  const [planWeeks, setPlanWeeks] = useState('8');
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3, 5]);
  const [cancelledInsult, setCancelledInsult] = useState<string | null>(null);
  const [insultTimer, setInsultTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : insets.bottom;

  const activePlan = getActivePlan();
  const completedPlans = plans.filter(p => p.status === 'completed');
  const cancelledPlans = plans.filter(p => p.status === 'cancelled');

  const handleCreatePlan = () => {
    if (activePlan) {
      Alert.alert('Active Plan', 'You already have an active training plan. Complete or cancel it before starting a new one.');
      return;
    }
    if (!planName.trim()) {
      Alert.alert('Name Required', 'Please name your plan.');
      return;
    }
    const startingDistance = profile?.personalBests.longestRun ?? 1;
    const schedule = generateAutoSchedule(parseFloat(goalKm), startingDistance, parseInt(planWeeks), selectedDays);
    const plan: TrainingPlan = {
      id: generateId(),
      name: planName.trim(),
      status: 'active',
      goalDistance: parseFloat(goalKm),
      deadline: null,
      createdAt: new Date().toISOString(),
      completedAt: null,
      type: 'auto',
      preferredDays: selectedDays,
      schedule,
      currentWeek: 1,
      startingDistance,
    };
    addPlan(plan);
    setShowCreate(false);
    setPlanName('');
  };

  const completeNextSession = (plan: TrainingPlan) => {
    const nextSession = plan.schedule.find(s => !s.completed && s.type === 'run');
    if (!nextSession) {
      updatePlan(plan.id, { status: 'completed', completedAt: new Date().toISOString() });
      return;
    }
    const newSchedule = plan.schedule.map(s =>
      s === nextSession ? { ...s, completed: true, completedAt: new Date().toISOString() } : s
    );
    const allDone = newSchedule.filter(s => s.type === 'run').every(s => s.completed);
    updatePlan(plan.id, {
      schedule: newSchedule,
      status: allDone ? 'completed' : 'active',
      completedAt: allDone ? new Date().toISOString() : null,
    });
  };

  const cancelPlan = (plan: TrainingPlan) => {
    Alert.alert('Cancel Plan', 'Cancel your training plan? Your progress will be lost.', [
      { text: 'Keep Going', style: 'cancel' },
      {
        text: 'Cancel Plan', style: 'destructive', onPress: () => {
          updatePlan(plan.id, { status: 'cancelled' });
          const insult = PLAN_CANCELLED_INSULTS[Math.floor(Math.random() * PLAN_CANCELLED_INSULTS.length)];
          setCancelledInsult(insult);
          const t = setTimeout(() => setCancelledInsult(null), 6000);
          setInsultTimer(t);
        }
      },
    ]);
  };

  const toggleDay = (day: number) => {
    setSelectedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort());
  };

  return (
    <GradientBackground>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPadding + 20, paddingBottom: bottomPadding + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <ThemedText type="title">Training Plans</ThemedText>
          {!activePlan && (
            <TouchableOpacity
              onPress={() => setShowCreate(true)}
              style={[styles.createBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={22} color={colors.primaryForeground} />
            </TouchableOpacity>
          )}
        </View>

        {cancelledInsult && (
          <GlassCard style={[styles.insultCard, { borderColor: colors.destructive + '40' }]}>
            <Ionicons name="close-circle" size={18} color={colors.destructive} />
            <ThemedText style={{ flex: 1, fontSize: 13, color: colors.foreground, marginLeft: 10, fontFamily: 'Outfit_400Regular', lineHeight: 20 }}>
              {cancelledInsult}
            </ThemedText>
            <TouchableOpacity onPress={() => setCancelledInsult(null)}>
              <Ionicons name="close" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          </GlassCard>
        )}

        {activePlan ? (
          <>
            <ThemedText style={styles.sectionLabel}>Active Plan</ThemedText>
            <PlanCard
              plan={activePlan}
              onComplete={() => completeNextSession(activePlan)}
              onCancel={() => cancelPlan(activePlan)}
            />
          </>
        ) : (
          <GlassCard style={styles.noActivePlan}>
            <Ionicons name="calendar-outline" size={36} color={colors.mutedForeground} />
            <ThemedText style={{ fontSize: 15, color: colors.foreground, fontFamily: 'Outfit_600SemiBold', marginTop: 12, textAlign: 'center' }}>No active plan</ThemedText>
            <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginTop: 6, textAlign: 'center' }}>
              Tap + to create a training plan
            </ThemedText>
          </GlassCard>
        )}

        {completedPlans.length > 0 && (
          <>
            <ThemedText style={styles.sectionLabel}>Completed</ThemedText>
            {completedPlans.map(p => (
              <PlanCard key={p.id} plan={p} onDelete={() => deletePlan(p.id)} />
            ))}
          </>
        )}

        {cancelledPlans.length > 0 && (
          <>
            <ThemedText style={styles.sectionLabel}>Cancelled</ThemedText>
            {cancelledPlans.map(p => (
              <PlanCard key={p.id} plan={p} onDelete={() => deletePlan(p.id)} />
            ))}
          </>
        )}
      </ScrollView>

      <Modal visible={showCreate} animationType="slide" transparent statusBarTranslucent>
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHandle} />
            <ThemedText type="subtitle" style={{ marginBottom: 20 }}>New Training Plan</ThemedText>

            <GlassCard style={{ padding: 14, marginBottom: 14 }}>
              <ThemedText style={styles.inputLabel}>Plan Name</ThemedText>
              <TextInput
                value={planName}
                onChangeText={setPlanName}
                placeholder="e.g. 10K in 8 weeks"
                placeholderTextColor={colors.mutedForeground}
                style={{ color: colors.foreground, fontSize: 16, fontFamily: 'Outfit_400Regular', paddingVertical: 8 }}
              />
            </GlassCard>

            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
              <GlassCard style={{ flex: 1, padding: 14 }}>
                <ThemedText style={styles.inputLabel}>Goal (km)</ThemedText>
                <TextInput
                  value={goalKm}
                  onChangeText={setGoalKm}
                  keyboardType="decimal-pad"
                  placeholderTextColor={colors.mutedForeground}
                  style={{ color: colors.foreground, fontSize: 20, fontFamily: 'Outfit_700Bold', paddingVertical: 8 }}
                />
              </GlassCard>
              <GlassCard style={{ flex: 1, padding: 14 }}>
                <ThemedText style={styles.inputLabel}>Weeks</ThemedText>
                <TextInput
                  value={planWeeks}
                  onChangeText={setPlanWeeks}
                  keyboardType="number-pad"
                  placeholderTextColor={colors.mutedForeground}
                  style={{ color: colors.foreground, fontSize: 20, fontFamily: 'Outfit_700Bold', paddingVertical: 8 }}
                />
              </GlassCard>
            </View>

            <GlassCard style={{ padding: 14, marginBottom: 20 }}>
              <ThemedText style={styles.inputLabel}>Run Days</ThemedText>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                {['M','T','W','T','F','S','S'].map((d, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => toggleDay(i + 1 > 7 ? 0 : i)}
                    style={[styles.dayBtn, { backgroundColor: selectedDays.includes(i) ? colors.primary : colors.muted }]}
                    activeOpacity={0.75}
                  >
                    <ThemedText style={{ fontSize: 13, fontFamily: 'Outfit_600SemiBold', color: selectedDays.includes(i) ? colors.primaryForeground : colors.mutedForeground }}>
                      {d}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </GlassCard>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                onPress={() => setShowCreate(false)}
                style={[styles.cancelBtn, { borderColor: colors.border }]}
                activeOpacity={0.75}
              >
                <ThemedText style={{ color: colors.foreground, fontFamily: 'Outfit_600SemiBold' }}>Cancel</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreatePlan}
                style={[styles.confirmBtn, { backgroundColor: colors.primary, flex: 1 }]}
                activeOpacity={0.85}
              >
                <ThemedText style={{ color: colors.primaryForeground, fontFamily: 'Outfit_700Bold', fontSize: 16 }}>Create Plan</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  createBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  insultCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 16, borderWidth: 1 },
  sectionLabel: { fontSize: 13, color: '#888', fontFamily: 'Outfit_600SemiBold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, marginTop: 8 } as any,
  planCard: { padding: 16, marginBottom: 12 },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  progressBar: { height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 12 },
  progressFill: { height: '100%', borderRadius: 2 },
  planActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12 },
  deleteBtn: { alignSelf: 'flex-end', padding: 4 },
  noActivePlan: { padding: 32, alignItems: 'center', marginBottom: 16 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#888', alignSelf: 'center', marginBottom: 16 },
  inputLabel: { fontSize: 11, color: '#888', fontFamily: 'Outfit_400Regular', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 } as any,
  dayBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  cancelBtn: { height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', borderWidth: 1, paddingHorizontal: 24 },
  confirmBtn: { height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
});
