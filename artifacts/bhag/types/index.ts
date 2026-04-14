import { ThemeId } from '@/constants/colors';

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type Units = 'metric' | 'imperial';
export type NavMode = 'orbital' | 'rail' | 'gesture' | 'capsule';
export type Surface = 'road' | 'trail' | 'treadmill';
export type StreakType = 'any_run' | 'distance_goal' | 'plan_session' | 'weekly_runs' | 'duration_goal';
export type MainScreen = 'home' | 'run' | 'history' | 'plans' | 'profile';
export type RunScreenMode = 'simple' | 'complex';
export type PlanStatus = 'active' | 'completed' | 'cancelled';

export interface PersonalBests {
  longestRun: number;
  fastestKm: number;
  fastest5km: number;
  fastest10km: number;
  mostKmInWeek: number;
  longestStreak: number;
}

export interface UserProfile {
  name: string;
  photo: string | null;
  banner: string | null;
  description: string;
  weight: number;
  height: number;
  age: number;
  gender: 'male' | 'female' | 'other';
  fitnessLevel: FitnessLevel;
  units: Units;
  themeId: ThemeId;
  navMode: NavMode;
  defaultScreen: MainScreen;
  streakType: StreakType;
  preferredSurface: Surface;
  runScreenMode: RunScreenMode;
  optedInFeatures: string[];
  kmAlertInterval: number;
  alertVibration: boolean;
  alertSound: boolean;
  alertVoice: boolean;
  disclaimersEnabled: boolean;
  xpPoints: number;
  totalRuns: number;
  totalDistance: number;
  totalDuration: number;
  currentStreak: number;
  longestStreak: number;
  lastRunDate: string | null;
  inactivityCount: number;
  personalBests: PersonalBests;
  weeklyRunTarget: number;
  dailyDurationGoal: number;
  dailyDistanceGoal: number;
}

export interface RunSplit {
  km: number;
  time: number;
  pace: number;
}

export interface Coordinate {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface Run {
  id: string;
  date: string;
  distance: number;
  duration: number;
  calories: number;
  pace: number;
  surface: Surface;
  splits: RunSplit[];
  route: Coordinate[];
  notes: string;
  goal: number;
  goalReached: boolean;
}

export interface PlanSession {
  week: number;
  day: number;
  dayOfWeek: number;
  type: 'run' | 'rest';
  targetDistance: number;
  completed: boolean;
  completedAt: string | null;
}

export interface TrainingPlan {
  id: string;
  name: string;
  status: PlanStatus;
  goalDistance: number;
  deadline: string | null;
  createdAt: string;
  completedAt: string | null;
  type: 'auto' | 'manual';
  preferredDays: number[];
  schedule: PlanSession[];
  currentWeek: number;
  startingDistance: number;
}

export interface SavedRoute {
  id: string;
  name: string;
  fingerprint: string;
  useCount: number;
  lastUsed: string;
  route: Coordinate[];
}

export interface IntervalSet {
  type: 'run' | 'rest';
  duration: number;
}

export interface ActiveRunSession {
  startTime: number;
  distance: number;
  duration: number;
  route: Coordinate[];
  splits: RunSplit[];
  calories: number;
  currentPace: number;
  kmAlertNext: number;
  isPaused: boolean;
  pauseStartTime: number | null;
  totalPausedTime: number;
  goal: number;
  goalReached: boolean;
  surface: Surface;
  intervalMode: boolean;
  intervals: IntervalSet[];
  currentIntervalIndex: number;
  currentIntervalRepeat: number;
  totalIntervalRepeats: number;
  intervalTimeLeft: number;
  alertKm: boolean;
  alertTime: boolean;
  lastAutoSave: number;
}
