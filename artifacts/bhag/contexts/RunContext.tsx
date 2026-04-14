import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { MET_VALUES, SURFACE_FACTORS, FITNESS_CALORIE_FACTORS, KM_MILESTONE_MESSAGES } from '@/constants/data';
import { ActiveRunSession, Coordinate, RunSplit, IntervalSet } from '@/types';
import { useApp } from './AppContext';

const SESSION_KEY = 'bhag_active_session';
const MIN_DISTANCE_METERS = 250;
const MAX_ACCURACY_METERS = 15;
const MAX_SPEED_MS = 15;
const AUTO_PAUSE_SPEED = 0.5;
const AUTO_PAUSE_SECONDS = 3;

interface RunContextType {
  isRunning: boolean;
  isPaused: boolean;
  session: ActiveRunSession | null;
  showCountdown: boolean;
  countdownValue: number;
  showSummary: boolean;
  completedRun: ActiveRunSession | null;
  startRun: (opts: StartRunOptions) => void;
  pauseRun: () => void;
  resumeRun: () => void;
  stopRun: () => void;
  dismissSummary: () => void;
  recoverSession: () => Promise<boolean>;
}

interface StartRunOptions {
  goal: number;
  surface: string;
  alertKm: boolean;
  alertTime: boolean;
  intervals: IntervalSet[];
  totalIntervalRepeats: number;
}

const RunContext = createContext<RunContextType | null>(null);

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function calculateCalories(
  distanceKm: number,
  durationSeconds: number,
  weightKg: number,
  surface: string,
  fitnessLevel: string
): number {
  if (durationSeconds === 0 || distanceKm === 0) return 0;
  const avgSpeedKmh = distanceKm / (durationSeconds / 3600);
  const avgPaceMinKm = avgSpeedKmh > 0 ? 60 / avgSpeedKmh : 10;
  let met = 6.0;
  for (const entry of MET_VALUES) {
    if (avgPaceMinKm >= entry.minPace) { met = entry.met; break; }
  }
  const surfaceFactor = SURFACE_FACTORS[surface] ?? 1.0;
  const fitnessFactor = FITNESS_CALORIE_FACTORS[fitnessLevel] ?? 1.0;
  return Math.round(met * weightKg * (durationSeconds / 3600) * surfaceFactor * fitnessFactor);
}

export function RunProvider({ children }: { children: React.ReactNode }) {
  const { profile, addRun, savedRoutes, addSavedRoute } = useApp();
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [session, setSession] = useState<ActiveRunSession | null>(null);
  const [showCountdown, setShowCountdown] = useState(false);
  const [countdownValue, setCountdownValue] = useState(3);
  const [showSummary, setShowSummary] = useState(false);
  const [completedRun, setCompletedRun] = useState<ActiveRunSession | null>(null);

  const sessionRef = useRef<ActiveRunSession | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const locationSubRef = useRef<Location.LocationSubscription | null>(null);
  const lowSpeedCountRef = useRef(0);
  const pendingStartRef = useRef<StartRunOptions | null>(null);

  const updateSession = useCallback((updater: (s: ActiveRunSession) => ActiveRunSession) => {
    setSession(prev => {
      if (!prev) return prev;
      const next = updater(prev);
      sessionRef.current = next;
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const fireKmAlert = useCallback((km: number) => {
    if (!profile) return;
    const msg = KM_MILESTONE_MESSAGES[km % KM_MILESTONE_MESSAGES.length].replace('{km}', String(km));
    if (profile.alertVibration && Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (profile.alertVoice && Platform.OS !== 'web') {
      Speech.speak(msg, { language: 'en' });
    }
  }, [profile]);

  const processLocation = useCallback((loc: Location.LocationObject) => {
    if (!sessionRef.current || sessionRef.current.isPaused) return;
    if (loc.coords.accuracy && loc.coords.accuracy > MAX_ACCURACY_METERS) return;

    const current: Coordinate = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      timestamp: loc.timestamp,
    };

    const route = sessionRef.current.route;
    if (route.length === 0) {
      updateSession(s => ({ ...s, route: [current] }));
      return;
    }

    const last = route[route.length - 1];
    const timeDelta = (loc.timestamp - last.timestamp) / 1000;
    if (timeDelta <= 0) return;

    const dLat = (current.latitude - last.latitude) * Math.PI / 180;
    const dLon = (current.longitude - last.longitude) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(last.latitude * Math.PI / 180) * Math.cos(current.latitude * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;
    const distanceMeters = 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const speedMs = distanceMeters / timeDelta;
    if (speedMs > MAX_SPEED_MS) return;

    if (speedMs < AUTO_PAUSE_SPEED) {
      lowSpeedCountRef.current++;
      if (lowSpeedCountRef.current >= AUTO_PAUSE_SECONDS) {
        updateSession(s => ({ ...s, isPaused: true, pauseStartTime: Date.now() }));
        setIsPaused(true);
      }
      return;
    }
    lowSpeedCountRef.current = 0;

    const distanceKm = distanceMeters / 1000;
    updateSession(s => {
      const newDistance = s.distance + distanceKm;
      const newRoute = [...s.route, current];
      const paceSecsPerKm = distanceKm > 0 ? timeDelta / distanceKm : s.currentPace;
      const newSplits = [...s.splits];

      let nextAlert = s.kmAlertNext;
      if (newDistance >= nextAlert) {
        const kmHit = Math.floor(newDistance / s.kmAlertNext) * s.kmAlertNext;
        fireKmAlert(Math.floor(kmHit));
        newSplits.push({
          km: Math.floor(newDistance),
          time: s.duration,
          pace: paceSecsPerKm,
        });
        nextAlert = (Math.floor(newDistance / s.kmAlertNext) + 1) * s.kmAlertNext;
      }

      const goalReached = !s.goalReached && s.goal > 0 && newDistance >= s.goal;
      if (goalReached && profile?.alertVibration && Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        if (profile?.alertVoice) Speech.speak('Goal reached! Keep running or stop — you have already won.', { language: 'en' });
      }

      return {
        ...s,
        distance: newDistance,
        route: newRoute,
        splits: newSplits,
        currentPace: paceSecsPerKm,
        kmAlertNext: nextAlert,
        goalReached: s.goalReached || goalReached,
      };
    });
  }, [updateSession, fireKmAlert, profile]);

  const startLocationTracking = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 2000,
          distanceInterval: 1,
        },
        processLocation
      );
      locationSubRef.current = sub;
    } catch (e) {
      console.warn('Location tracking failed', e);
    }
  }, [processLocation]);

  const doCountdown = useCallback((opts: StartRunOptions) => {
    setShowCountdown(true);
    setCountdownValue(3);
    let count = 3;

    const tick = () => {
      if (Platform.OS !== 'web') {
        if (count === 3) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        else if (count === 2) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        else if (count === 1) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      if (count > 0) {
        setCountdownValue(count);
        count--;
        setTimeout(tick, 1000);
      } else {
        setShowCountdown(false);
        actuallyStartRun(opts);
      }
    };
    setTimeout(tick, 100);
  }, []);

  const actuallyStartRun = useCallback(async (opts: StartRunOptions) => {
    const newSession: ActiveRunSession = {
      startTime: Date.now(),
      distance: 0,
      duration: 0,
      route: [],
      splits: [],
      calories: 0,
      currentPace: 0,
      kmAlertNext: opts.alertKm ? (profile?.kmAlertInterval ?? 1) : 999999,
      isPaused: false,
      pauseStartTime: null,
      totalPausedTime: 0,
      goal: opts.goal,
      goalReached: false,
      surface: opts.surface as 'road' | 'trail' | 'treadmill',
      intervalMode: opts.intervals.length > 0,
      intervals: opts.intervals,
      currentIntervalIndex: 0,
      currentIntervalRepeat: 0,
      totalIntervalRepeats: opts.totalIntervalRepeats,
      intervalTimeLeft: opts.intervals[0]?.duration ?? 0,
      alertKm: opts.alertKm,
      alertTime: opts.alertTime,
      lastAutoSave: Date.now(),
    };
    sessionRef.current = newSession;
    setSession(newSession);
    setIsRunning(true);
    setIsPaused(false);
    await startLocationTracking();

    timerRef.current = setInterval(() => {
      setSession(prev => {
        if (!prev || prev.isPaused) return prev;
        const newDuration = prev.duration + 1;
        const weightKg = profile?.units === 'imperial'
          ? (profile?.weight ?? 70) * 0.453592
          : (profile?.weight ?? 70);
        const newCalories = calculateCalories(
          prev.distance, newDuration, weightKg,
          prev.surface, profile?.fitnessLevel ?? 'beginner'
        );

        let intervalTimeLeft = prev.intervalTimeLeft;
        let currentIntervalIndex = prev.currentIntervalIndex;
        let currentIntervalRepeat = prev.currentIntervalRepeat;

        if (prev.intervalMode && prev.intervals.length > 0 && opts.alertTime) {
          intervalTimeLeft--;
          if (intervalTimeLeft <= 0) {
            const nextIndex = (currentIntervalIndex + 1) % prev.intervals.length;
            if (nextIndex === 0) currentIntervalRepeat++;
            if (currentIntervalRepeat < prev.totalIntervalRepeats) {
              currentIntervalIndex = nextIndex;
              intervalTimeLeft = prev.intervals[nextIndex].duration;
              if (Platform.OS !== 'web') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              }
            }
          }
        }

        const next: ActiveRunSession = {
          ...prev,
          duration: newDuration,
          calories: newCalories,
          intervalTimeLeft,
          currentIntervalIndex,
          currentIntervalRepeat,
        };
        sessionRef.current = next;
        return next;
      });
    }, 1000);
  }, [profile, startLocationTracking]);

  const startRun = useCallback((opts: StartRunOptions) => {
    doCountdown(opts);
  }, [doCountdown]);

  const pauseRun = useCallback(() => {
    updateSession(s => ({ ...s, isPaused: true, pauseStartTime: Date.now() }));
    setIsPaused(true);
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [updateSession]);

  const resumeRun = useCallback(() => {
    lowSpeedCountRef.current = 0;
    updateSession(s => ({
      ...s,
      isPaused: false,
      totalPausedTime: s.totalPausedTime + (s.pauseStartTime ? Date.now() - s.pauseStartTime : 0),
      pauseStartTime: null,
    }));
    setIsPaused(false);
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [updateSession]);

  const stopRun = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (locationSubRef.current) locationSubRef.current.remove();
    timerRef.current = null;
    locationSubRef.current = null;

    const s = sessionRef.current;
    if (!s) { setIsRunning(false); return; }

    const distanceMeters = s.distance * 1000;
    if (distanceMeters >= MIN_DISTANCE_METERS) {
      const weightKg = profile?.units === 'imperial'
        ? (profile?.weight ?? 70) * 0.453592
        : (profile?.weight ?? 70);
      const run = {
        id: generateId(),
        date: new Date().toISOString(),
        distance: s.distance,
        duration: s.duration,
        calories: calculateCalories(s.distance, s.duration, weightKg, s.surface, profile?.fitnessLevel ?? 'beginner'),
        pace: s.distance > 0 ? s.duration / s.distance : 0,
        surface: s.surface,
        splits: s.splits,
        route: s.route,
        notes: '',
        goal: s.goal,
        goalReached: s.goalReached,
      };
      await addRun(run);
      setCompletedRun(s);
      setShowSummary(true);
    }

    await AsyncStorage.removeItem(SESSION_KEY);
    setIsRunning(false);
    setIsPaused(false);
    setSession(null);
    sessionRef.current = null;
  }, [profile, addRun]);

  const dismissSummary = useCallback(() => {
    setShowSummary(false);
    setCompletedRun(null);
  }, []);

  const recoverSession = useCallback(async () => {
    try {
      const str = await AsyncStorage.getItem(SESSION_KEY);
      if (!str) return false;
      const recovered: ActiveRunSession = JSON.parse(str);
      sessionRef.current = recovered;
      setSession(recovered);
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (locationSubRef.current) locationSubRef.current.remove();
    };
  }, []);

  return (
    <RunContext.Provider value={{
      isRunning, isPaused, session, showCountdown, countdownValue,
      showSummary, completedRun, startRun, pauseRun, resumeRun,
      stopRun, dismissSummary, recoverSession,
    }}>
      {children}
    </RunContext.Provider>
  );
}

export function useRun() {
  const ctx = useContext(RunContext);
  if (!ctx) throw new Error('useRun must be used within RunProvider');
  return ctx;
}
