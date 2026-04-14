export const RUNNING_JOKES = [
  "Why did the runner bring a map? Because they heard the road to success has a lot of turns!",
  "Running is the only sport where you can lose a race and still win — by not quitting.",
  "I run because punching people is frowned upon.",
  "My running playlist has one song: Heavy Breathing, by Me.",
  "The only bad run is the one that didn't happen. The second worst? Monday morning.",
  "I'm not slow. I'm just giving everyone else a head start.",
  "Running: cheaper than therapy, harder than excuses.",
  "Distance running is 90% mental. The other 10% is also mental.",
];

export const INACTIVITY_INSULTS = [
  "Day {day} without running. Your sneakers are starting to question their life choices.",
  "It's been {day} days. Even your couch is bored of you now.",
  "{day} days idle. At this rate, your GPS will forget what movement looks like.",
  "Day {day}. Your running shoes filed a missing person report.",
  "{day} days. The local pigeons are now faster than you.",
  "Day {day} of doing nothing. Even your shadow is disappointed.",
  "{day} days gone. Your fitness app has started showing reruns.",
  "Day {day}. Your heart rate monitor thinks you're a houseplant.",
  "{day} days of rest. Impressive. Tragically impressive.",
  "Day {day}. Your legs called. They said they forgot what effort feels like.",
];

export const KM_MILESTONE_MESSAGES = [
  "{km} km done. Keep moving, champion.",
  "Kilometre {km} in the bag. Your lungs are lying — you can do more.",
  "{km} km complete. The finish line is just a rumour.",
  "Hit {km} km. Pain is temporary, glory is forever.",
  "{km} kilometres down. You're doing something most people only talk about.",
];

export const PLAN_CANCELLED_INSULTS = [
  "Plan cancelled. Even the training schedule gave up on you first.",
  "You missed enough days to kill the plan. Time to start fresh — and maybe mean it this time.",
  "Plan terminated. On the bright side, you've mastered the art of not running.",
  "That plan is toast. Burned by inactivity. Ready to try again?",
];

export const GOAL_REACHED_MESSAGES = [
  "Goal hit! You crushed it.",
  "Target reached. Keep running or stop — you've already won.",
  "Distance goal complete. The rest is bonus.",
];

export const INTERVAL_TEMPLATES = [
  {
    id: 'beginner-walk-run',
    name: 'Beginner Walk/Run',
    description: '1 min run, 2 min walk — repeat 8 times',
    level: 'beginner' as const,
    intervals: [
      { type: 'run' as const, duration: 60 },
      { type: 'rest' as const, duration: 120 },
    ],
    repeat: 8,
  },
  {
    id: 'c25k-week1',
    name: 'C25K Style',
    description: '90s run, 90s walk — repeat 8 times',
    level: 'beginner' as const,
    intervals: [
      { type: 'run' as const, duration: 90 },
      { type: 'rest' as const, duration: 90 },
    ],
    repeat: 8,
  },
  {
    id: 'intermediate-intervals',
    name: 'Tempo Intervals',
    description: '3 min run, 1 min walk — repeat 6 times',
    level: 'intermediate' as const,
    intervals: [
      { type: 'run' as const, duration: 180 },
      { type: 'rest' as const, duration: 60 },
    ],
    repeat: 6,
  },
  {
    id: 'speed-work',
    name: 'Speed Work',
    description: '2 min fast, 2 min easy — repeat 6 times',
    level: 'intermediate' as const,
    intervals: [
      { type: 'run' as const, duration: 120 },
      { type: 'rest' as const, duration: 120 },
    ],
    repeat: 6,
  },
  {
    id: 'tabata-run',
    name: 'Tabata Sprint',
    description: '20s sprint, 10s rest — repeat 8 times',
    level: 'advanced' as const,
    intervals: [
      { type: 'run' as const, duration: 20 },
      { type: 'rest' as const, duration: 10 },
    ],
    repeat: 8,
  },
  {
    id: 'advanced-pyramid',
    name: 'Pyramid',
    description: '1, 2, 3, 2, 1 min hard with 1 min recovery',
    level: 'advanced' as const,
    intervals: [
      { type: 'run' as const, duration: 60 },
      { type: 'rest' as const, duration: 60 },
      { type: 'run' as const, duration: 120 },
      { type: 'rest' as const, duration: 60 },
      { type: 'run' as const, duration: 180 },
      { type: 'rest' as const, duration: 60 },
      { type: 'run' as const, duration: 120 },
      { type: 'rest' as const, duration: 60 },
      { type: 'run' as const, duration: 60 },
    ],
    repeat: 1,
  },
];

export const FITNESS_QUIZ = [
  {
    id: 'runs_per_week',
    question: 'How often do you currently run?',
    options: [
      { label: 'Never or rarely', value: 0 },
      { label: '1-2 times per week', value: 1 },
      { label: '3-4 times per week', value: 2 },
      { label: '5+ times per week', value: 3 },
    ],
  },
  {
    id: 'longest_run',
    question: 'What is the longest distance you can run without stopping?',
    options: [
      { label: 'Less than 1 km', value: 0 },
      { label: '1 to 5 km', value: 1 },
      { label: '5 to 10 km', value: 2 },
      { label: 'More than 10 km', value: 3 },
    ],
  },
  {
    id: 'experience',
    question: 'How long have you been running regularly?',
    options: [
      { label: 'I\'m just starting', value: 0 },
      { label: 'Less than 6 months', value: 1 },
      { label: '6 months to 2 years', value: 2 },
      { label: 'More than 2 years', value: 3 },
    ],
  },
];

export const STREAK_TYPE_OPTIONS = [
  { id: 'any_run', label: 'Any Run', description: 'Run at least once, any distance' },
  { id: 'distance_goal', label: 'Distance Goal', description: 'Hit your daily km target' },
  { id: 'plan_session', label: 'Training Plan', description: 'Complete today\'s plan session' },
  { id: 'weekly_runs', label: 'Weekly Runs', description: 'Hit your weekly run count' },
  { id: 'duration_goal', label: 'Duration Goal', description: 'Run for minimum time' },
];

export const OPTED_IN_FEATURES = [
  { id: 'gps', label: 'GPS Tracking', description: 'Track your exact route and distance', icon: 'location', required: true },
  { id: 'alerts', label: 'Km & Interval Alerts', description: 'Vibration and sound at each km or interval', icon: 'notifications' },
  { id: 'voice', label: 'Voice Alerts', description: 'Spoken updates while you run', icon: 'mic' },
  { id: 'calories', label: 'Calorie Tracking', description: 'Accurate burn estimates using your body data', icon: 'flame' },
  { id: 'map', label: 'Map View', description: 'Live map and route replay', icon: 'map' },
  { id: 'plans', label: 'Training Plans', description: 'Auto-generated or custom progressive plans', icon: 'calendar' },
  { id: 'streak', label: 'Streak Tracking', description: 'Daily motivation through streaks', icon: 'trending-up' },
  { id: 'reminders', label: 'Run Reminders', description: 'Daily nudges with friendly insults if inactive', icon: 'alarm' },
];

export const MET_VALUES: { minPace: number; met: number }[] = [
  { minPace: 0, met: 12.5 },
  { minPace: 4.3, met: 11.5 },
  { minPace: 5.0, met: 10.5 },
  { minPace: 6.0, met: 9.0 },
  { minPace: 7.5, met: 8.3 },
  { minPace: 10.0, met: 6.0 },
];

export const SURFACE_FACTORS: Record<string, number> = {
  road: 1.0,
  trail: 1.08,
  treadmill: 0.95,
};

export const FITNESS_CALORIE_FACTORS: Record<string, number> = {
  beginner: 1.05,
  intermediate: 1.0,
  advanced: 0.95,
};
