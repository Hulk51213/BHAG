# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## BHAG — Expo Mobile App

### Purpose
GPS running tracker with glassmorphism UI, training plans, calorie tracking, and run history.

### Location
`artifacts/bhag/` — Expo app, port 22538, preview path: `/`

### Key Features
- Multi-step onboarding (welcome → features → quiz → theme → nav → profile → run mode → ready)
- 5 dark + 5 light glassmorphism themes
- GPS run tracking with auto-pause, accuracy filtering, MET-based calories
- Interval training with templates
- Training plan generator (auto-schedule based on goal + fitness level)
- Run history grouped by "Month · Week N"
- Personal records, XP/progression system
- Profile with photo/banner, theme picker, alerts settings

### Tech Stack
- Expo SDK 54 + expo-router 6
- AsyncStorage for all persistence (no backend)
- expo-location for GPS, expo-speech for voice alerts, expo-haptics for vibration
- react-native-maps@1.18.0 (native-only via `.native.tsx` file split)
- @expo-google-fonts/outfit (Outfit 400/600/700)
- react-native-svg for ProgressRing component

### Architecture
- `contexts/AppContext.tsx` — main app state (profile, runs, plans, themes)
- `contexts/RunContext.tsx` — active run session state machine
- `hooks/useColors.ts` — reads theme from AppContext
- `constants/colors.ts` — all 10 theme definitions
- `constants/data.ts` — jokes, insults, MET values, interval templates
- `types/index.ts` — all TypeScript types

### Important Notes
- react-native-maps must stay at 1.18.0 and NOT be in app.json plugins
- Map view is split into `.native.tsx` and `.tsx` to avoid web bundling issues
- expo-speech should NOT be in app.json plugins (no app.plugin.js)
- UUID: uses `Date.now().toString() + Math.random().toString(36).substr(2, 9)` pattern
