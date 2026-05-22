# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**EduManage** is a cross-platform school management system (SMS) built with Expo/React Native. It supports four user roles — Student, Teacher, Parent, and Admin — each with role-specific UI colors and feature sets. The app targets iOS, Android, and web from a single codebase.

## Commands

```bash
# Start Expo development server
npm run dev

# Type checking (no emit)
npm run typecheck

# Linting
npm run lint

# Web export/build
npm run build:web
```

There is no test runner configured yet.

## Architecture

### Routing (Expo Router)

File-based routing under `app/`, following Next.js conventions:

- `app/index.tsx` — Splash/auth check (entry point)
- `app/onboarding.tsx` → `app/domain-selection.tsx` → `app/auth/` — Unauthenticated flow
- `app/(tabs)/` — Authenticated tab shell (Home, Schedule, Notifications, Profile)

Stack navigation is defined in `app/_layout.tsx`. Tab navigation is in `app/(tabs)/_layout.tsx`. The `@/*` path alias maps to the project root.

### Data Flow

The app currently uses **mock data** from `data/mockData.ts` — Supabase (`@supabase/supabase-js`) is installed but not yet wired to screens. When connecting real data, the TypeScript interfaces in `types/index.ts` define the expected shape for all entities (User, Assignment, Exam, Attendance, Fee, Schedule, Notification, etc.).

### Design System

All design tokens live in `constants/Colors.ts`:
- **Role colors:** student `#8B5CF6`, teacher `#059669`, parent `#DC2626`, admin `#7C2D12`
- **Brand colors:** primary `#2563EB`, secondary `#10B981`, accent `#F59E0B`
- **Spacing scale:** xs(4) → xxl(48)
- **Typography presets:** h1–h3, body, caption, small

All styling uses React Native `StyleSheet` — no CSS-in-JS or Tailwind.

### Reusable UI Components (`components/ui/`)

| Component | Key props |
|---|---|
| `Button` | `variant`: primary / secondary / outline / ghost |
| `Input` | supports `leftIcon`, `rightIcon`, `error`, `secureTextEntry` |
| `Card` | thin wrapper providing shadow/elevation |
| `Avatar` | renders image or falls back to initials |
| `LoadingSpinner` | accepts optional `text` label |

Icons come from `lucide-react-native`. Gradients use `expo-linear-gradient`.

### Role-Based UI Pattern

Role selection (`app/auth/role-selection.tsx`) sets a role that flows into login/signup screens to change accent colors and copy. The four roles drive feature visibility throughout the authenticated section — always check the active role when adding new screens.
