import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActiveRunSession } from '@/types';
import { useColors } from '@/hooks/useColors';
import { GlassCard } from './GlassCard';
import { ThemedText } from './ThemedText';
import { StatBadge } from './StatBadge';

interface RunSummaryModalProps {
  visible: boolean;
  session: ActiveRunSession | null;
  onClose: () => void;
}

function formatTime(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function formatPace(secsPerKm: number) {
  if (secsPerKm === 0) return '--:--';
  const m = Math.floor(secsPerKm / 60);
  const s = Math.round(secsPerKm % 60);
  return `${m}:${String(s).padStart(2,'0')}`;
}

export function RunSummaryModal({ visible, session, onClose }: RunSummaryModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  if (!session) return null;

  const avgPace = session.distance > 0 ? session.duration / session.distance : 0;

  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent>
      <View style={[styles.overlay, { backgroundColor: colors.background + 'E0' }]}>
        <ScrollView
          contentContainerStyle={[styles.container, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.iconRow}>
            <View style={[styles.iconBg, { backgroundColor: colors.primary + '30' }]}>
              <Ionicons name="checkmark-circle" size={56} color={colors.primary} />
            </View>
          </View>
          <ThemedText type="title" style={styles.title}>
            {session.goalReached ? 'Goal Crushed!' : 'Run Complete'}
          </ThemedText>
          <ThemedText type="muted" style={styles.subtitle}>
            {session.goalReached ? 'You reached your target. Legendary.' : 'Every run counts. Great effort.'}
          </ThemedText>

          <View style={styles.statsGrid}>
            <StatBadge label="Distance" value={session.distance.toFixed(2)} unit="km" style={styles.stat} size="lg" />
            <StatBadge label="Duration" value={formatTime(session.duration)} style={styles.stat} size="lg" />
            <StatBadge label="Avg Pace" value={formatPace(avgPace)} unit="/km" style={styles.stat} />
            <StatBadge label="Calories" value={String(session.calories)} unit="kcal" style={styles.stat} />
          </View>

          {session.splits.length > 0 && (
            <GlassCard style={styles.splitsCard}>
              <ThemedText type="subtitle" style={{ marginBottom: 12 }}>Splits</ThemedText>
              {session.splits.map((split, i) => (
                <View key={i} style={[styles.splitRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
                  <ThemedText style={{ color: colors.mutedForeground }}>Km {split.km}</ThemedText>
                  <ThemedText style={{ fontFamily: 'Outfit_600SemiBold' }}>{formatPace(split.pace)}/km</ThemedText>
                  <ThemedText style={{ color: colors.mutedForeground }}>{formatTime(split.time)}</ThemedText>
                </View>
              ))}
            </GlassCard>
          )}

          <TouchableOpacity
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
            onPress={onClose}
            activeOpacity={0.85}
          >
            <ThemedText style={{ color: colors.primaryForeground, fontFamily: 'Outfit_700Bold', fontSize: 17 }}>
              Done
            </ThemedText>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  container: { paddingHorizontal: 20, alignItems: 'center' },
  iconRow: { marginBottom: 16 },
  iconBg: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  title: { textAlign: 'center', marginBottom: 6 },
  subtitle: { textAlign: 'center', marginBottom: 28 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', width: '100%', marginBottom: 20 },
  stat: { flex: 1, minWidth: 140 },
  splitsCard: { width: '100%', padding: 16, marginBottom: 24 },
  splitRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  doneBtn: { width: '100%', height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
});
