import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ThemeId, THEMES, ThemeColors, DEFAULT_THEME_ID } from '@/constants/colors';
import { UserProfile, Run, TrainingPlan, SavedRoute } from '@/types';

const STORAGE_KEYS = {
  USER_PROFILE: 'bhag_user_profile',
  RUN_HISTORY: 'bhag_run_history',
  PLANS: 'bhag_plans',
  SAVED_ROUTES: 'bhag_saved_routes',
  ONBOARDING_DONE: 'bhag_onboarding_done',
};

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  photo: null,
  banner: null,
  description: '',
  weight: 70,
  height: 170,
  age: 25,
  gender: 'male',
  fitnessLevel: 'beginner',
  units: 'metric',
  themeId: DEFAULT_THEME_ID,
  navMode: 'orbital',
  defaultScreen: 'home',
  streakType: 'any_run',
  preferredSurface: 'road',
  runScreenMode: 'simple',
  optedInFeatures: ['gps', 'alerts'],
  kmAlertInterval: 1,
  alertVibration: true,
  alertSound: true,
  alertVoice: false,
  disclaimersEnabled: true,
  xpPoints: 0,
  totalRuns: 0,
  totalDistance: 0,
  totalDuration: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastRunDate: null,
  inactivityCount: 0,
  personalBests: {
    longestRun: 0,
    fastestKm: 0,
    fastest5km: 0,
    fastest10km: 0,
    mostKmInWeek: 0,
    longestStreak: 0,
  },
  weeklyRunTarget: 3,
  dailyDurationGoal: 30,
  dailyDistanceGoal: 5,
};

interface AppContextType {
  profile: UserProfile | null;
  theme: ThemeColors;
  runHistory: Run[];
  plans: TrainingPlan[];
  savedRoutes: SavedRoute[];
  onboardingDone: boolean;
  isLoaded: boolean;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  setTheme: (themeId: ThemeId) => Promise<void>;
  addRun: (run: Run) => Promise<void>;
  deleteRun: (runId: string) => Promise<void>;
  addPlan: (plan: TrainingPlan) => Promise<void>;
  updatePlan: (planId: string, updates: Partial<TrainingPlan>) => Promise<void>;
  deletePlan: (planId: string) => Promise<void>;
  completeOnboarding: (profile: UserProfile) => Promise<void>;
  addSavedRoute: (route: SavedRoute) => Promise<void>;
  getActivePlan: () => TrainingPlan | null;
}

export const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [runHistory, setRunHistory] = useState<Run[]>([]);
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const theme = THEMES[(profile?.themeId ?? DEFAULT_THEME_ID)];

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [profileStr, historyStr, plansStr, routesStr, onboardingStr] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE),
        AsyncStorage.getItem(STORAGE_KEYS.RUN_HISTORY),
        AsyncStorage.getItem(STORAGE_KEYS.PLANS),
        AsyncStorage.getItem(STORAGE_KEYS.SAVED_ROUTES),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE),
      ]);
      let parsedProfile: UserProfile | null = profileStr ? JSON.parse(profileStr) : null;
      if (historyStr) setRunHistory(JSON.parse(historyStr));
      if (plansStr) setPlans(JSON.parse(plansStr));
      if (routesStr) setSavedRoutes(JSON.parse(routesStr));
      if (onboardingStr === 'true') setOnboardingDone(true);

      if (parsedProfile) {
        const today = new Date().toDateString();
        const lastRun = parsedProfile.lastRunDate ? new Date(parsedProfile.lastRunDate).toDateString() : null;
        if (lastRun && lastRun !== today) {
          parsedProfile = { ...parsedProfile, inactivityCount: parsedProfile.inactivityCount + 1 };
          await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(parsedProfile));
        }
      }
      if (parsedProfile) setProfile(parsedProfile);
    } catch (e) {
      console.warn('Failed to load data', e);
    } finally {
      setIsLoaded(true);
    }
  };

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    const newProfile = { ...(profile ?? DEFAULT_PROFILE), ...updates };
    setProfile(newProfile);
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(newProfile));
  }, [profile]);

  const setTheme = useCallback(async (themeId: ThemeId) => {
    await updateProfile({ themeId });
  }, [updateProfile]);

  const addRun = useCallback(async (run: Run) => {
    const newHistory = [run, ...runHistory];
    setRunHistory(newHistory);
    await AsyncStorage.setItem(STORAGE_KEYS.RUN_HISTORY, JSON.stringify(newHistory));

    if (profile) {
      const newTotalRuns = profile.totalRuns + 1;
      const newTotalDistance = profile.totalDistance + run.distance;
      const newTotalDuration = profile.totalDuration + run.duration;
      const newXp = profile.xpPoints + Math.floor(run.distance * 10);

      const today = new Date().toDateString();
      const lastRun = profile.lastRunDate ? new Date(profile.lastRunDate).toDateString() : null;
      const yesterday = new Date(Date.now() - 86400000).toDateString();

      let newStreak = profile.currentStreak;
      if (lastRun !== today) {
        newStreak = lastRun === yesterday ? profile.currentStreak + 1 : 1;
      }

      const bests = { ...profile.personalBests };
      if (run.distance > bests.longestRun) bests.longestRun = run.distance;
      if (run.splits.length > 0) {
        const fastestKm = Math.min(...run.splits.map(s => s.pace));
        if (bests.fastestKm === 0 || fastestKm < bests.fastestKm) bests.fastestKm = fastestKm;
      }
      if (run.distance >= 5 && (bests.fastest5km === 0 || run.duration < bests.fastest5km)) {
        bests.fastest5km = run.duration;
      }
      if (run.distance >= 10 && (bests.fastest10km === 0 || run.duration < bests.fastest10km)) {
        bests.fastest10km = run.duration;
      }
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);
      weekStart.setHours(0, 0, 0, 0);
      const weekKm = newHistory
        .filter(r => new Date(r.date) >= weekStart)
        .reduce((a, r) => a + r.distance, 0);
      if (weekKm > bests.mostKmInWeek) bests.mostKmInWeek = weekKm;
      if (newStreak > bests.longestStreak) bests.longestStreak = newStreak;

      await updateProfile({
        totalRuns: newTotalRuns,
        totalDistance: newTotalDistance,
        totalDuration: newTotalDuration,
        xpPoints: newXp,
        currentStreak: newStreak,
        longestStreak: Math.max(profile.longestStreak, newStreak),
        lastRunDate: new Date().toISOString(),
        inactivityCount: 0,
        personalBests: bests,
      });
    }
  }, [runHistory, profile, updateProfile]);

  const deleteRun = useCallback(async (runId: string) => {
    const newHistory = runHistory.filter(r => r.id !== runId);
    setRunHistory(newHistory);
    await AsyncStorage.setItem(STORAGE_KEYS.RUN_HISTORY, JSON.stringify(newHistory));
  }, [runHistory]);

  const addPlan = useCallback(async (plan: TrainingPlan) => {
    const newPlans = [plan, ...plans];
    setPlans(newPlans);
    await AsyncStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(newPlans));
  }, [plans]);

  const updatePlan = useCallback(async (planId: string, updates: Partial<TrainingPlan>) => {
    const newPlans = plans.map(p => p.id === planId ? { ...p, ...updates } : p);
    setPlans(newPlans);
    await AsyncStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(newPlans));
  }, [plans]);

  const deletePlan = useCallback(async (planId: string) => {
    const newPlans = plans.filter(p => p.id !== planId);
    setPlans(newPlans);
    await AsyncStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(newPlans));
  }, [plans]);

  const completeOnboarding = useCallback(async (newProfile: UserProfile) => {
    setProfile(newProfile);
    setOnboardingDone(true);
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(newProfile)),
      AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true'),
    ]);
  }, []);

  const addSavedRoute = useCallback(async (route: SavedRoute) => {
    const existing = savedRoutes.findIndex(r => r.fingerprint === route.fingerprint);
    let newRoutes: SavedRoute[];
    if (existing >= 0) {
      newRoutes = savedRoutes.map((r, i) =>
        i === existing ? { ...r, useCount: r.useCount + 1, lastUsed: new Date().toISOString() } : r
      );
    } else {
      newRoutes = [route, ...savedRoutes];
    }
    setSavedRoutes(newRoutes);
    await AsyncStorage.setItem(STORAGE_KEYS.SAVED_ROUTES, JSON.stringify(newRoutes));
  }, [savedRoutes]);

  const getActivePlan = useCallback(() => {
    return plans.find(p => p.status === 'active') ?? null;
  }, [plans]);

  return (
    <AppContext.Provider value={{
      profile, theme, runHistory, plans, savedRoutes, onboardingDone, isLoaded,
      updateProfile, setTheme, addRun, deleteRun, addPlan, updatePlan, deletePlan,
      completeOnboarding, addSavedRoute, getActivePlan,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
