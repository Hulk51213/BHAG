import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  View, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Platform, Image, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/contexts/AppContext';
import { useColors } from '@/hooks/useColors';
import { ThemedText } from '@/components/ThemedText';
import { GlassCard } from '@/components/GlassCard';
import { GradientBackground } from '@/components/GradientBackground';
import { THEMES, THEME_LIST, ThemeId } from '@/constants/colors';
import { FitnessLevel, Units } from '@/types';

function formatTime(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function formatPace(secsPerKm: number) {
  if (!secsPerKm || secsPerKm === 0) return '—';
  const m = Math.floor(secsPerKm / 60);
  const s = Math.round(secsPerKm % 60);
  return `${m}:${String(s).padStart(2,'0')} min/km`;
}

export default function ProfileScreen() {
  const { profile, updateProfile, setTheme, runHistory } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profile?.name ?? '');
  const [editWeight, setEditWeight] = useState(String(profile?.weight ?? 70));
  const [editHeight, setEditHeight] = useState(String(profile?.height ?? 170));
  const [editAge, setEditAge] = useState(String(profile?.age ?? 25));
  const [editDesc, setEditDesc] = useState(profile?.description ?? '');
  const [activeSection, setActiveSection] = useState<'stats' | 'records' | 'settings'>('stats');

  const topPadding = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPadding = Platform.OS === 'web' ? 34 : insets.bottom;

  const pickPhoto = async () => {
    if (Platform.OS === 'web') return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!result.canceled) updateProfile({ photo: result.assets[0].uri });
  };

  const pickBanner = async () => {
    if (Platform.OS === 'web') return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [3, 1], quality: 0.8 });
    if (!result.canceled) updateProfile({ banner: result.assets[0].uri });
  };

  const saveProfile = () => {
    updateProfile({
      name: editName.trim() || profile?.name,
      weight: parseFloat(editWeight) || profile?.weight,
      height: parseFloat(editHeight) || profile?.height,
      age: parseInt(editAge) || profile?.age,
      description: editDesc,
    });
    setEditing(false);
  };

  const bests = profile?.personalBests;
  const levelLabel = profile ? (profile.fitnessLevel.charAt(0).toUpperCase() + profile.fitnessLevel.slice(1)) : 'Beginner';
  const xpProgress = profile ? Math.min(1, (profile.xpPoints % 500) / 500) : 0;
  const totalRuns = profile?.totalRuns ?? 0;
  const totalDist = profile?.totalDistance ?? 0;
  const totalDuration = profile?.totalDuration ?? 0;
  const currentStreak = profile?.currentStreak ?? 0;

  return (
    <GradientBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPadding + 100 }}
      >
        <TouchableOpacity onPress={pickBanner} activeOpacity={0.85}>
          <View style={[styles.banner, { backgroundColor: colors.primary + '30', marginTop: topPadding }]}>
            {profile?.banner ? (
              <Image source={{ uri: profile.banner }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
            ) : (
              <View style={styles.bannerPlaceholder}>
                <Ionicons name="image-outline" size={28} color={colors.primary} />
                <ThemedText style={{ fontSize: 13, color: colors.primary, fontFamily: 'Outfit_400Regular', marginTop: 6 }}>Tap to set banner</ThemedText>
              </View>
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.avatarRow}>
          <TouchableOpacity onPress={pickPhoto} activeOpacity={0.85}>
            <View style={[styles.avatar, { backgroundColor: colors.primary + '30', borderColor: colors.surface, borderWidth: 4 }]}>
              {profile?.photo ? (
                <Image source={{ uri: profile.photo }} style={[StyleSheet.absoluteFillObject, { borderRadius: 44 }]} />
              ) : (
                <Ionicons name="person" size={36} color={colors.primary} />
              )}
            </View>
          </TouchableOpacity>
          <View style={styles.avatarInfo}>
            {editing ? (
              <TextInput
                value={editName}
                onChangeText={setEditName}
                style={{ color: colors.foreground, fontSize: 22, fontFamily: 'Outfit_700Bold', borderBottomWidth: 1, borderBottomColor: colors.primary, paddingBottom: 4 }}
              />
            ) : (
              <ThemedText style={{ fontSize: 22, fontFamily: 'Outfit_700Bold', color: colors.foreground }}>{profile?.name ?? 'Runner'}</ThemedText>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <View style={[styles.levelBadge, { backgroundColor: colors.primary + '25' }]}>
                <ThemedText style={{ fontSize: 12, color: colors.primary, fontFamily: 'Outfit_600SemiBold' }}>
                  {levelLabel}
                </ThemedText>
              </View>
              <ThemedText style={{ fontSize: 12, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular' }}>
                {profile?.xpPoints ?? 0} XP
              </ThemedText>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => { if (editing) saveProfile(); else setEditing(true); }}
            style={[styles.editBtn, { backgroundColor: editing ? colors.primary : colors.glass, borderColor: colors.glassBorder }]}
            activeOpacity={0.75}
          >
            <Ionicons name={editing ? 'checkmark' : 'pencil'} size={18} color={editing ? colors.primaryForeground : colors.foreground} />
          </TouchableOpacity>
        </View>

        <View style={[styles.xpRow, { paddingHorizontal: 20, marginBottom: 20 }]}>
          <View style={[styles.xpBar, { backgroundColor: colors.muted }]}>
            <View style={[styles.xpFill, { backgroundColor: colors.primary, width: `${xpProgress * 100}%` as unknown as number }]} />
          </View>
        </View>

        {editing && (
          <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <GlassCard style={{ padding: 16 }}>
              <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
                <View style={{ flex: 1 }}>
                  <ThemedText style={styles.label}>Weight (kg)</ThemedText>
                  <TextInput value={editWeight} onChangeText={setEditWeight} keyboardType="decimal-pad" style={[styles.input, { color: colors.foreground, borderBottomColor: colors.border }]} />
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText style={styles.label}>Height (cm)</ThemedText>
                  <TextInput value={editHeight} onChangeText={setEditHeight} keyboardType="decimal-pad" style={[styles.input, { color: colors.foreground, borderBottomColor: colors.border }]} />
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText style={styles.label}>Age</ThemedText>
                  <TextInput value={editAge} onChangeText={setEditAge} keyboardType="number-pad" style={[styles.input, { color: colors.foreground, borderBottomColor: colors.border }]} />
                </View>
              </View>
              <ThemedText style={styles.label}>Bio</ThemedText>
              <TextInput value={editDesc} onChangeText={setEditDesc} multiline placeholder="Something about you..." placeholderTextColor={colors.mutedForeground} style={{ color: colors.foreground, fontSize: 14, fontFamily: 'Outfit_400Regular', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border }} />
            </GlassCard>
          </View>
        )}

        <View style={styles.tabs}>
          {(['stats', 'records', 'settings'] as const).map(tab => (
            <TouchableOpacity key={tab} onPress={() => setActiveSection(tab)} activeOpacity={0.75}
              style={[styles.tab, activeSection === tab && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
            >
              <ThemedText style={{ fontSize: 14, fontFamily: activeSection === tab ? 'Outfit_600SemiBold' : 'Outfit_400Regular', color: activeSection === tab ? colors.primary : colors.mutedForeground, textTransform: 'capitalize' }}>
                {tab}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          {activeSection === 'stats' && (
            <>
              <View style={styles.statsGrid}>
                {[
                  { label: 'Total Runs', value: String(totalRuns), icon: 'footsteps' },
                  { label: 'Total km', value: totalDist.toFixed(1), icon: 'location' },
                  { label: 'Time Run', value: formatTime(totalDuration), icon: 'time' },
                  { label: 'Streak', value: String(currentStreak) + ' days', icon: 'flame' },
                ].map(stat => (
                  <GlassCard key={stat.label} style={styles.statItem}>
                    <Ionicons name={stat.icon as 'footsteps'} size={20} color={colors.primary} />
                    <ThemedText style={{ fontSize: 20, fontFamily: 'Outfit_700Bold', color: colors.foreground, marginTop: 8 }}>{stat.value}</ThemedText>
                    <ThemedText style={{ fontSize: 11, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', textAlign: 'center', marginTop: 2 }}>{stat.label}</ThemedText>
                  </GlassCard>
                ))}
              </View>
              {profile?.description ? (
                <GlassCard style={{ padding: 16, marginTop: 8 }}>
                  <ThemedText style={{ color: colors.foreground, fontFamily: 'Outfit_400Regular', lineHeight: 22 }}>{profile.description}</ThemedText>
                </GlassCard>
              ) : null}
            </>
          )}

          {activeSection === 'records' && (
            <>
              <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 16, marginTop: 4 }}>Your personal bests</ThemedText>
              {[
                { label: 'Longest Run', value: bests?.longestRun ? `${bests.longestRun.toFixed(2)} km` : '—' },
                { label: 'Fastest km', value: bests?.fastestKm ? formatPace(bests.fastestKm) : '—' },
                { label: 'Fastest 5K', value: bests?.fastest5km ? formatTime(bests.fastest5km) : '—' },
                { label: 'Fastest 10K', value: bests?.fastest10km ? formatTime(bests.fastest10km) : '—' },
                { label: 'Best Weekly km', value: bests?.mostKmInWeek ? `${bests.mostKmInWeek.toFixed(1)} km` : '—' },
                { label: 'Longest Streak', value: `${bests?.longestStreak ?? 0} days` },
              ].map(rec => (
                <GlassCard key={rec.label} style={styles.recordRow}>
                  <ThemedText style={{ fontFamily: 'Outfit_400Regular', color: colors.foreground }}>{rec.label}</ThemedText>
                  <ThemedText style={{ fontFamily: 'Outfit_700Bold', color: colors.primary }}>{rec.value}</ThemedText>
                </GlassCard>
              ))}
            </>
          )}

          {activeSection === 'settings' && (
            <>
              <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 12, marginTop: 4 }}>Appearance</ThemedText>
              <View style={styles.themeGrid}>
                {THEME_LIST.map(t => (
                  <TouchableOpacity key={t.id} onPress={() => setTheme(t.id)} activeOpacity={0.8} style={styles.themeItemWrap}>
                    <View style={[styles.themeItem, { backgroundColor: t.background, borderColor: profile?.themeId === t.id ? t.primary : t.border, borderWidth: profile?.themeId === t.id ? 2.5 : 1 }]}>
                      <View style={[styles.themeAccent, { backgroundColor: t.primary }]} />
                    </View>
                    <ThemedText style={{ fontSize: 10, color: profile?.themeId === t.id ? colors.primary : colors.mutedForeground, textAlign: 'center', marginTop: 4, fontFamily: profile?.themeId === t.id ? 'Outfit_600SemiBold' : 'Outfit_400Regular' }}>
                      {t.name}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>

              <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 12, marginTop: 20 }}>Fitness Level</ThemedText>
              <GlassCard style={{ padding: 4, flexDirection: 'row', gap: 4 }}>
                {(['beginner', 'intermediate', 'advanced'] as FitnessLevel[]).map(l => (
                  <TouchableOpacity key={l} onPress={() => updateProfile({ fitnessLevel: l })} activeOpacity={0.75}
                    style={[styles.levelBtn, { flex: 1, backgroundColor: profile?.fitnessLevel === l ? colors.primary : 'transparent' }]}
                  >
                    <ThemedText style={{ fontSize: 12, textAlign: 'center', fontFamily: 'Outfit_600SemiBold', color: profile?.fitnessLevel === l ? colors.primaryForeground : colors.mutedForeground, textTransform: 'capitalize' }}>
                      {l}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </GlassCard>

              <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 12, marginTop: 20 }}>Units</ThemedText>
              <GlassCard style={{ padding: 4, flexDirection: 'row', gap: 4 }}>
                {(['metric', 'imperial'] as Units[]).map(u => (
                  <TouchableOpacity key={u} onPress={() => updateProfile({ units: u })} activeOpacity={0.75}
                    style={[styles.levelBtn, { flex: 1, backgroundColor: profile?.units === u ? colors.primary : 'transparent' }]}
                  >
                    <ThemedText style={{ fontSize: 12, textAlign: 'center', fontFamily: 'Outfit_600SemiBold', color: profile?.units === u ? colors.primaryForeground : colors.mutedForeground, textTransform: 'capitalize' }}>
                      {u}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </GlassCard>

              <ThemedText style={{ fontSize: 13, color: colors.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 12, marginTop: 20 }}>Alerts</ThemedText>
              <GlassCard style={{ padding: 16 }}>
                {[
                  { label: 'Vibration alerts', key: 'alertVibration' as const },
                  { label: 'Sound alerts', key: 'alertSound' as const },
                  { label: 'Voice alerts', key: 'alertVoice' as const },
                ].map(item => (
                  <View key={item.key} style={[styles.toggleRow, { borderBottomColor: colors.border }]}>
                    <ThemedText style={{ fontFamily: 'Outfit_400Regular', color: colors.foreground }}>{item.label}</ThemedText>
                    <TouchableOpacity
                      onPress={() => updateProfile({ [item.key]: !profile?.[item.key] })}
                      style={[styles.toggleSwitch, { backgroundColor: profile?.[item.key] ? colors.primary : colors.muted }]}
                      activeOpacity={0.75}
                    >
                      <View style={[styles.toggleKnob, { left: profile?.[item.key] ? 18 : 2 }]} />
                    </TouchableOpacity>
                  </View>
                ))}
              </GlassCard>
            </>
          )}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  banner: { height: 140, justifyContent: 'center', alignItems: 'center' },
  bannerPlaceholder: { alignItems: 'center' },
  avatarRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 20, marginTop: -36, marginBottom: 12, gap: 14 },
  avatar: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarInfo: { flex: 1, paddingBottom: 4 },
  levelBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  editBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginBottom: 4 },
  xpRow: { marginBottom: 4 },
  xpBar: { height: 4, borderRadius: 2, overflow: 'hidden' },
  xpFill: { height: '100%', borderRadius: 2 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', marginBottom: 20, paddingHorizontal: 20 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  statItem: { width: '47%', padding: 16, alignItems: 'center' },
  recordRow: { padding: 14, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  themeItemWrap: { alignItems: 'center', width: '18%' },
  themeItem: { width: '100%', aspectRatio: 1, borderRadius: 10, overflow: 'hidden' },
  themeAccent: { position: 'absolute', top: -10, right: -10, width: 30, height: 30, borderRadius: 15 },
  levelBtn: { paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1 },
  toggleSwitch: { width: 40, height: 24, borderRadius: 12, position: 'relative' },
  toggleKnob: { position: 'absolute', top: 3, width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' },
  label: { fontSize: 11, color: '#888', fontFamily: 'Outfit_400Regular', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 } as any,
  input: { color: '#fff', fontSize: 18, fontFamily: 'Outfit_700Bold', borderBottomWidth: 1, paddingVertical: 6 },
});
