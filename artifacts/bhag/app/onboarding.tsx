import { Ionicons } from '@expo/vector-icons';
import React, { useState, useRef } from 'react';
import {
  View, StyleSheet, TouchableOpacity, ScrollView, TextInput,
  Dimensions, FlatList, Alert, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { useColors } from '@/hooks/useColors';
import { ThemedText } from '@/components/ThemedText';
import { GlassCard } from '@/components/GlassCard';
import { GradientBackground } from '@/components/GradientBackground';
import { THEMES, ThemeId, THEME_LIST } from '@/constants/colors';
import { RUNNING_JOKES, OPTED_IN_FEATURES, FITNESS_QUIZ } from '@/constants/data';
import { UserProfile, NavMode, MainScreen, FitnessLevel } from '@/types';

const { width } = Dimensions.get('window');

const STEPS = [
  'welcome',
  'features',
  'quiz',
  'theme',
  'nav',
  'profile',
  'runscreen',
  'ready',
] as const;

type Step = typeof STEPS[number];

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const joke = RUNNING_JOKES[Math.floor(Math.random() * RUNNING_JOKES.length)];

  const [step, setStep] = useState<Step>('welcome');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(['gps', 'alerts']);
  const [fitnessAnswers, setFitnessAnswers] = useState<Record<string, number>>({});
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>('midnight-blue');
  const [selectedNav, setSelectedNav] = useState<NavMode>('orbital');
  const [selectedScreen, setSelectedScreen] = useState<MainScreen>('home');
  const [runMode, setRunMode] = useState<'simple' | 'complex'>('simple');
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('70');
  const [height, setHeight] = useState('170');
  const [age, setAge] = useState('25');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [isCreating, setIsCreating] = useState(false);

  const stepIndex = STEPS.indexOf(step);

  const toggleFeature = (id: string) => {
    if (id === 'gps') return;
    setSelectedFeatures(prev =>
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const calculateFitnessLevel = (): FitnessLevel => {
    const total = Object.values(fitnessAnswers).reduce((a, b) => a + b, 0);
    if (total >= 7) return 'advanced';
    if (total >= 4) return 'intermediate';
    return 'beginner';
  };

  const handleFinish = async () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter your name to continue.');
      return;
    }
    setIsCreating(true);
    const fitnessLevel = calculateFitnessLevel();
    const profile: UserProfile = {
      name: name.trim(),
      photo: null,
      banner: null,
      description: '',
      weight: parseFloat(weight) || 70,
      height: parseFloat(height) || 170,
      age: parseInt(age) || 25,
      gender,
      fitnessLevel,
      units: 'metric',
      themeId: selectedTheme,
      navMode: selectedNav,
      defaultScreen: selectedScreen,
      streakType: 'any_run',
      preferredSurface: 'road',
      runScreenMode: runMode,
      optedInFeatures: selectedFeatures,
      kmAlertInterval: 1,
      alertVibration: true,
      alertSound: true,
      alertVoice: selectedFeatures.includes('voice'),
      disclaimersEnabled: true,
      xpPoints: 0,
      totalRuns: 0,
      totalDistance: 0,
      totalDuration: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastRunDate: null,
      inactivityCount: 0,
      personalBests: { longestRun: 0, fastestKm: 0, fastest5km: 0, fastest10km: 0, mostKmInWeek: 0, longestStreak: 0 },
      weeklyRunTarget: 3,
      dailyDurationGoal: 30,
      dailyDistanceGoal: 5,
    };
    await completeOnboarding(profile);
    router.replace('/(tabs)');
  };

  const quizStepsNeeded = selectedFeatures.includes('calories') || selectedFeatures.includes('plans');

  const next = () => {
    if (step === 'features') {
      setStep(quizStepsNeeded ? 'quiz' : 'theme');
    } else {
      const idx = STEPS.indexOf(step);
      if (idx < STEPS.length - 1) setStep(STEPS[idx + 1]);
    }
  };

  const back = () => {
    if (step === 'theme' && !quizStepsNeeded) {
      setStep('features');
    } else {
      const idx = STEPS.indexOf(step);
      if (idx > 0) setStep(STEPS[idx - 1]);
    }
  };

  const c = THEMES[selectedTheme];

  const renderStep = () => {
    switch (step) {
      case 'welcome':
        return (
          <View style={styles.stepContainer}>
            <View style={[styles.logoCircle, { backgroundColor: c.primary + '25' }]}>
              <ThemedText style={{ fontSize: 48, fontFamily: 'Outfit_700Bold', color: c.primary }}>B</ThemedText>
            </View>
            <ThemedText style={{ fontSize: 38, fontFamily: 'Outfit_700Bold', color: c.foreground, textAlign: 'center', marginTop: 16 }}>
              BHAG
            </ThemedText>
            <ThemedText style={{ fontSize: 15, color: c.mutedForeground, textAlign: 'center', marginTop: 6, fontFamily: 'Outfit_400Regular' }}>
              Big Hairy Audacious Goal
            </ThemedText>
            <GlassCard style={styles.jokeCard}>
              <Ionicons name="chatbubble-ellipses" size={20} color={c.primary} style={{ marginBottom: 8 }} />
              <ThemedText style={{ fontSize: 15, color: c.foreground, textAlign: 'center', lineHeight: 22, fontFamily: 'Outfit_400Regular' }}>
                {joke}
              </ThemedText>
            </GlassCard>
            <ThemedText style={{ fontSize: 13, color: c.mutedForeground, textAlign: 'center', marginTop: 20, fontFamily: 'Outfit_400Regular' }}>
              Let's set you up. It takes under 2 minutes.
            </ThemedText>
          </View>
        );

      case 'features':
        return (
          <View style={styles.stepContainer}>
            <ThemedText type="title" style={{ textAlign: 'center', marginBottom: 6 }}>Choose your features</ThemedText>
            <ThemedText type="muted" style={{ textAlign: 'center', marginBottom: 24 }}>
              GPS tracking is always on. Toggle the rest.
            </ThemedText>
            {OPTED_IN_FEATURES.map(f => {
              const on = selectedFeatures.includes(f.id);
              return (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => toggleFeature(f.id)}
                  activeOpacity={f.required ? 1 : 0.75}
                  style={{ marginBottom: 10 }}
                >
                  <GlassCard style={[styles.featureRow, on && { borderColor: c.primary, borderWidth: 1.5 }]}>
                    <View style={[styles.featureIcon, { backgroundColor: c.primary + '20' }]}>
                      <Ionicons name={f.icon as 'location'} size={22} color={c.primary} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 14 }}>
                      <ThemedText style={{ fontFamily: 'Outfit_600SemiBold', fontSize: 15, color: c.foreground }}>{f.label}</ThemedText>
                      <ThemedText style={{ fontSize: 13, color: c.mutedForeground, fontFamily: 'Outfit_400Regular', marginTop: 2 }}>{f.description}</ThemedText>
                    </View>
                    <View style={[styles.toggle, { backgroundColor: on ? c.primary : c.muted }]}>
                      <View style={[styles.toggleKnob, { left: on ? 18 : 2 }]} />
                    </View>
                  </GlassCard>
                </TouchableOpacity>
              );
            })}
          </View>
        );

      case 'quiz':
        return (
          <View style={styles.stepContainer}>
            <ThemedText type="title" style={{ textAlign: 'center', marginBottom: 6 }}>Fitness Quiz</ThemedText>
            <ThemedText type="muted" style={{ textAlign: 'center', marginBottom: 24 }}>
              Helps us calibrate calories and plans.
            </ThemedText>
            {FITNESS_QUIZ.map(q => (
              <View key={q.id} style={{ marginBottom: 20 }}>
                <ThemedText style={{ fontFamily: 'Outfit_600SemiBold', fontSize: 15, color: c.foreground, marginBottom: 10 }}>
                  {q.question}
                </ThemedText>
                {q.options.map(opt => {
                  const selected = fitnessAnswers[q.id] === opt.value;
                  return (
                    <TouchableOpacity
                      key={String(opt.value)}
                      onPress={() => setFitnessAnswers(prev => ({ ...prev, [q.id]: opt.value }))}
                      activeOpacity={0.75}
                      style={{ marginBottom: 8 }}
                    >
                      <GlassCard style={[styles.quizOption, selected && { borderColor: c.primary, borderWidth: 1.5 }]}>
                        <ThemedText style={{ fontFamily: selected ? 'Outfit_600SemiBold' : 'Outfit_400Regular', color: selected ? c.primary : c.foreground }}>
                          {opt.label}
                        </ThemedText>
                        {selected && <Ionicons name="checkmark-circle" size={20} color={c.primary} />}
                      </GlassCard>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        );

      case 'theme':
        return (
          <View style={styles.stepContainer}>
            <ThemedText type="title" style={{ textAlign: 'center', marginBottom: 6 }}>Pick your theme</ThemedText>
            <ThemedText type="muted" style={{ textAlign: 'center', marginBottom: 24 }}>5 dark + 5 light</ThemedText>
            <View style={styles.themeGrid}>
              {THEME_LIST.map(t => {
                const selected = t.id === selectedTheme;
                return (
                  <TouchableOpacity key={t.id} onPress={() => setSelectedTheme(t.id)} activeOpacity={0.8} style={styles.themeItemWrap}>
                    <View style={[styles.themeItem, { backgroundColor: t.background, borderColor: selected ? t.primary : t.border, borderWidth: selected ? 2.5 : 1 }]}>
                      <View style={[styles.themeAccent, { backgroundColor: t.primary }]} />
                      <View style={[styles.themeAccent2, { backgroundColor: t.glass }]} />
                    </View>
                    <ThemedText style={{ fontSize: 11, color: selected ? c.primary : c.mutedForeground, textAlign: 'center', marginTop: 5, fontFamily: selected ? 'Outfit_600SemiBold' : 'Outfit_400Regular' }}>
                      {t.name}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );

      case 'nav':
        return (
          <View style={styles.stepContainer}>
            <ThemedText type="title" style={{ textAlign: 'center', marginBottom: 6 }}>Navigation style</ThemedText>
            <ThemedText type="muted" style={{ textAlign: 'center', marginBottom: 24 }}>
              How you move between screens. Changeable later.
            </ThemedText>
            {([
              { id: 'orbital', label: 'Orbital Hub', desc: 'Central hub with orbiting nav items', icon: 'radio-button-on' },
              { id: 'rail', label: 'Vertical Rail', desc: 'Vertical side rail navigation', icon: 'menu' },
              { id: 'gesture', label: 'Gesture-Only', desc: 'Swipe between screens', icon: 'hand-left' },
              { id: 'capsule', label: 'Top Capsule', desc: 'Floating capsule at the top', icon: 'ellipse' },
            ] as const).map(n => (
              <TouchableOpacity key={n.id} onPress={() => setSelectedNav(n.id)} activeOpacity={0.75} style={{ marginBottom: 10 }}>
                <GlassCard style={[styles.navOption, selectedNav === n.id && { borderColor: c.primary, borderWidth: 1.5 }]}>
                  <View style={[styles.featureIcon, { backgroundColor: c.primary + '20' }]}>
                    <Ionicons name={n.icon} size={22} color={c.primary} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <ThemedText style={{ fontFamily: 'Outfit_600SemiBold', fontSize: 15, color: c.foreground }}>{n.label}</ThemedText>
                    <ThemedText style={{ fontSize: 13, color: c.mutedForeground, fontFamily: 'Outfit_400Regular' }}>{n.desc}</ThemedText>
                  </View>
                  {selectedNav === n.id && <Ionicons name="checkmark-circle" size={22} color={c.primary} />}
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
        );

      case 'profile':
        return (
          <View style={styles.stepContainer}>
            <ThemedText type="title" style={{ textAlign: 'center', marginBottom: 6 }}>Your profile</ThemedText>
            <ThemedText type="muted" style={{ textAlign: 'center', marginBottom: 24 }}>Used for accurate calorie tracking.</ThemedText>
            <GlassCard style={{ padding: 16, marginBottom: 16, width: '100%' }}>
              <ThemedText style={{ fontSize: 12, color: c.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Name</ThemedText>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={c.mutedForeground}
                style={{ fontSize: 16, color: c.foreground, fontFamily: 'Outfit_400Regular', paddingVertical: 8 }}
              />
            </GlassCard>
            <View style={{ flexDirection: 'row', gap: 12, width: '100%', marginBottom: 16 }}>
              <GlassCard style={{ flex: 1, padding: 16 }}>
                <ThemedText style={{ fontSize: 12, color: c.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Weight (kg)</ThemedText>
                <TextInput value={weight} onChangeText={setWeight} keyboardType="numeric" placeholderTextColor={c.mutedForeground} style={{ fontSize: 16, color: c.foreground, fontFamily: 'Outfit_400Regular', paddingVertical: 8 }} />
              </GlassCard>
              <GlassCard style={{ flex: 1, padding: 16 }}>
                <ThemedText style={{ fontSize: 12, color: c.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Height (cm)</ThemedText>
                <TextInput value={height} onChangeText={setHeight} keyboardType="numeric" placeholderTextColor={c.mutedForeground} style={{ fontSize: 16, color: c.foreground, fontFamily: 'Outfit_400Regular', paddingVertical: 8 }} />
              </GlassCard>
            </View>
            <GlassCard style={{ padding: 16, width: '100%', marginBottom: 16 }}>
              <ThemedText style={{ fontSize: 12, color: c.mutedForeground, fontFamily: 'Outfit_400Regular', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>Gender</ThemedText>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {(['male', 'female', 'other'] as const).map(g => (
                  <TouchableOpacity key={g} onPress={() => setGender(g)} activeOpacity={0.75}
                    style={[styles.genderBtn, { borderColor: gender === g ? c.primary : c.border, backgroundColor: gender === g ? c.primary + '20' : 'transparent' }]}
                  >
                    <ThemedText style={{ fontSize: 13, fontFamily: gender === g ? 'Outfit_600SemiBold' : 'Outfit_400Regular', color: gender === g ? c.primary : c.mutedForeground, textTransform: 'capitalize' }}>
                      {g}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </View>
            </GlassCard>
          </View>
        );

      case 'runscreen':
        return (
          <View style={styles.stepContainer}>
            <ThemedText type="title" style={{ textAlign: 'center', marginBottom: 6 }}>Run screen style</ThemedText>
            <ThemedText type="muted" style={{ textAlign: 'center', marginBottom: 24 }}>Simple is clean. Complex shows more data.</ThemedText>
            {([
              { id: 'simple', label: 'Simple', desc: 'Distance, time, and controls. Clean and focused.', icon: 'remove-circle-outline' },
              { id: 'complex', label: 'Complex', desc: 'Full data dashboard with swipeable panels.', icon: 'grid' },
            ] as const).map(m => (
              <TouchableOpacity key={m.id} onPress={() => setRunMode(m.id)} activeOpacity={0.75} style={{ marginBottom: 10 }}>
                <GlassCard style={[styles.navOption, runMode === m.id && { borderColor: c.primary, borderWidth: 1.5 }]}>
                  <View style={[styles.featureIcon, { backgroundColor: c.primary + '20' }]}>
                    <Ionicons name={m.icon} size={22} color={c.primary} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <ThemedText style={{ fontFamily: 'Outfit_600SemiBold', fontSize: 15, color: c.foreground }}>{m.label}</ThemedText>
                    <ThemedText style={{ fontSize: 13, color: c.mutedForeground, fontFamily: 'Outfit_400Regular' }}>{m.desc}</ThemedText>
                  </View>
                  {runMode === m.id && <Ionicons name="checkmark-circle" size={22} color={c.primary} />}
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
        );

      case 'ready':
        return (
          <View style={[styles.stepContainer, { alignItems: 'center' }]}>
            <View style={[styles.logoCircle, { backgroundColor: c.primary + '25', width: 120, height: 120, borderRadius: 60 }]}>
              <Ionicons name="rocket" size={52} color={c.primary} />
            </View>
            <ThemedText style={{ fontSize: 34, fontFamily: 'Outfit_700Bold', color: c.foreground, textAlign: 'center', marginTop: 20 }}>
              You're set!
            </ThemedText>
            <ThemedText style={{ fontSize: 16, color: c.mutedForeground, textAlign: 'center', marginTop: 12, lineHeight: 24, fontFamily: 'Outfit_400Regular' }}>
              Welcome to BHAG, {name.trim() || 'runner'}. Your first big goal starts now. Let's go.
            </ThemedText>
            <GlassCard style={styles.summaryCard}>
              <ThemedText style={{ fontFamily: 'Outfit_600SemiBold', color: c.foreground, fontSize: 15, marginBottom: 12 }}>Your setup</ThemedText>
              {[
                { label: 'Theme', val: THEMES[selectedTheme].name },
                { label: 'Level', val: selectedFeatures.includes('calories') ? calculateFitnessLevel().charAt(0).toUpperCase() + calculateFitnessLevel().slice(1) : 'Beginner' },
                { label: 'Navigation', val: ['orbital', 'rail', 'gesture', 'capsule'].includes(selectedNav) ? { orbital: 'Orbital Hub', rail: 'Vertical Rail', gesture: 'Gesture-Only', capsule: 'Top Capsule' }[selectedNav] : selectedNav },
                { label: 'Features', val: `${selectedFeatures.length} enabled` },
              ].map(item => (
                <View key={item.label} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                  <ThemedText style={{ color: c.mutedForeground, fontFamily: 'Outfit_400Regular' }}>{item.label}</ThemedText>
                  <ThemedText style={{ color: c.foreground, fontFamily: 'Outfit_600SemiBold' }}>{item.val}</ThemedText>
                </View>
              ))}
            </GlassCard>
          </View>
        );
    }
  };

  return (
    <GradientBackground>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.progressRow}>
          {STEPS.map((s, i) => (
            <View key={s} style={[styles.progressDot, {
              backgroundColor: i <= stepIndex ? colors.primary : colors.muted,
              width: i === stepIndex ? 20 : 8,
            }]} />
          ))}
        </View>
        {renderStep()}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background + 'E0' }]}>
        {stepIndex > 0 && (
          <TouchableOpacity onPress={back} style={[styles.backBtn, { borderColor: colors.border }]} activeOpacity={0.75}>
            <Ionicons name="arrow-back" size={20} color={colors.foreground} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={step === 'ready' ? handleFinish : next}
          style={[styles.nextBtn, { backgroundColor: THEMES[selectedTheme].primary, flex: stepIndex > 0 ? 1 : undefined, width: stepIndex === 0 ? '100%' : undefined }]}
          activeOpacity={0.85}
          disabled={isCreating}
        >
          <ThemedText style={{ color: THEMES[selectedTheme].primaryForeground, fontFamily: 'Outfit_700Bold', fontSize: 17 }}>
            {step === 'ready' ? 'Start Running' : 'Continue'}
          </ThemedText>
          {step !== 'ready' && <Ionicons name="arrow-forward" size={20} color={THEMES[selectedTheme].primaryForeground} style={{ marginLeft: 8 }} />}
        </TouchableOpacity>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20 },
  progressRow: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginBottom: 28, alignItems: 'center' },
  progressDot: { height: 8, borderRadius: 4 },
  stepContainer: { width: '100%' },
  jokeCard: { padding: 20, marginTop: 28, alignItems: 'center' },
  featureRow: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  featureIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  toggle: { width: 40, height: 24, borderRadius: 12, position: 'relative' },
  toggleKnob: { position: 'absolute', top: 3, width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  themeItemWrap: { width: (width - 56) / 3.5, alignItems: 'center' },
  themeItem: { width: (width - 56) / 3.5, aspectRatio: 1, borderRadius: 14, overflow: 'hidden', justifyContent: 'flex-end' },
  themeAccent: { position: 'absolute', top: -20, right: -20, width: 60, height: 60, borderRadius: 30 },
  themeAccent2: { position: 'absolute', bottom: 10, left: 10, width: 30, height: 30, borderRadius: 15 },
  navOption: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  quizOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  genderBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  summaryCard: { padding: 16, width: '100%', marginTop: 24 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, flexDirection: 'row', gap: 12 },
  backBtn: { width: 54, height: 54, borderRadius: 27, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  nextBtn: { height: 54, borderRadius: 27, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  logoCircle: { width: 90, height: 90, borderRadius: 45, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 20 },
});
