# RECOMP PROTOCOL — Full Functional Flow

## Architecture Overview

```
index.html → main.jsx → AuthScreen / Onboarding / App
                              └── AppContext.Provider
                                   ├── TrainTab
                                   ├── LogTab
                                   ├── ProgressTab
                                   ├── ProgramTab
                                   └── HistoryTab
```

---

## File Map (20 files)

| File | Purpose |
|---|---|
| `index.html` | SPA entry point, mounts `<div id="root">`, loads `main.jsx` |
| `main.jsx` | Root React component — auth gate, onboarding gate, session/profile state, renders `<App>` |
| `supabase.js` | Creates and exports Supabase client from env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) |
| `supabase-rls.sql` | SQL for Supabase RLS policies on `kv_store` table (user isolation) |
| `package.json` | Project config — React 18, Supabase JS, Vite, Vitest |
| `vite.config.js` | Vite config with React plugin + Vitest JSDOM setup |
| `eslint.config.js` | ESLint flat config — React/hooks rules, no-console warnings |
| `src/App.jsx` | Main application shell — all state management, 5-tab layout, Context provider |
| `src/AppContext.jsx` | Creates `AppContext` + `useApp()` hook for consuming context |
| `src/storage.js` | `setupStorage(userId)` — dual-write storage layer (Supabase + localStorage fallback) |
| `src/theme.js` | Dark-themed design system — colors (`C`), font (`F`), global CSS (`CSS`) |
| `src/constants.js` | Storage keys (`SK`), 6 default workout templates (PPL A/B), 5 default meals, `buildMilestones()`, `uid()`, `fmt()` |
| `src/AuthScreen.jsx` | Login/Signup form using Supabase auth. Exports `GLOBAL_RESET`, `inputStyle`, `btnStyle` |
| `src/Onboarding.jsx` | 3-step wizard: About You → Weight Goals → Daily Nutrition |
| `src/components/ui.jsx` | Reusable primitives: `Card`, `Title`, `Sec`, `Tag`, `Row`, `Bar`, `Inp`, `Sel`, `Btn` |
| `src/components/Graph.jsx` | SVG line chart component (memoized), shows trend arrow + gradient fill |
| `src/components/CrudForms.jsx` | `AddExerciseForm`, `AddTemplateForm`, `AddMealForm` — inline CRUD forms |
| `src/components/ErrorBoundary.jsx` | Class-based error boundary with "Try Again" recovery |
| `src/tabs/TrainTab.jsx` | Active workout tracker with set/rep logging, PR detection, exercise navigation |
| `src/tabs/LogTab.jsx` | Daily metrics form (weight, nutrition, sleep, steps, energy, water, notes) |
| `src/tabs/ProgressTab.jsx` | Dashboard: streak, heatmap, PR board, milestones, graphs, coach insights |
| `src/tabs/ProgramTab.jsx` | Full CRUD for workout templates, exercises, meals, profile editing |
| `src/tabs/HistoryTab.jsx` | Reverse-chronological timeline of logs + sessions, CSV export, log deletion |
| `src/test/setup.js` | Test setup — imports `@testing-library/jest-dom` |
| `src/test/constants.test.js` | Unit tests for `buildMilestones`, `uid`, `fmt`, `SK` |
| `src/test/ErrorBoundary.test.jsx` | Tests for ErrorBoundary rendering and recovery |

---

## User Journey

### First Visit

```
index.html → main.jsx (Root component)
  ├─ Loading: splash screen "Loading..."
  ├─ No session → <AuthScreen />
  │   └─ User signs up (email + password, min 6 chars)
  │   └─ "Check email to confirm" banner
  │   └─ User confirms email, signs in
  ├─ Session exists, no profile → <Onboarding />
  │   ├─ Step 1: Name, Age, Height
  │   ├─ Step 2: Current Weight, Target Weight
  │   └─ Step 3: Calories, Protein, Carbs, Fats targets
  │   └─ Profile saved → renders <App />
  └─ Session + profile → <App />
```

### Daily Use Flow

```
App loads → reads entries, sessions, templates, meals from storage
  └─ User lands on "Train" tab (default)
      ├─ Today's workout auto-selected based on day-of-week
      ├─ Tap START → active workout mode
      │   ├─ Navigate exercises (numbered buttons)
      │   ├─ Log weight/reps per set → mark DONE
      │   ├─ PR auto-detected → yellow flash animation
      │   ├─ Skip exercises or Finish Early
      │   └─ Finish → session saved
      ├─ Switch to "Log" tab → enter daily metrics
      ├─ Check "Progress" tab → see streaks, heatmap, graphs
      ├─ Manage "Program" tab → edit workouts/meals/profile
      └─ Review "History" tab → timeline + CSV export
```

---

## Data Flows

### Authentication Flow

```
AuthScreen → supabase.auth.signUp() / signInWithPassword()
  → Supabase handles email/password auth
  → onAuthStateChange fires 'SIGNED_IN'
  → Root.init(session) called
    → setupStorage(session.user.id) — attaches window.storage
    → Loads profile from kv_store
    → Sets session + profile state
  → Logout: supabase.auth.signOut() → clears session + profile
```

### Storage Flow (Dual-Write Pattern)

```
┌─────────────┐    writes first    ┌──────────────┐
│ localStorage │◄──────────────────│  App State   │
│  (instant)   │                   │  (React)     │
└──────┬───────┘                   └──────┬───────┘
       │ cached                          │ then
       │                          ┌──────▼───────┐
       │◄─────── read fallback ───│   Supabase   │
       │                          │  kv_store    │
       └──────────────────────────└──────────────┘
```

**Read:** Supabase first → cache to localStorage → fallback to localStorage if Supabase fails  
**Write:** localStorage immediately → UPSERT Supabase async (fire-and-forget with error logging)  
**Isolation:** RLS policies ensure each user only accesses their own rows  
**Offline-capable:** App works with localStorage alone if Supabase is unreachable

**Supabase Table: `kv_store`**

| Column | Type | Description |
|---|---|---|
| `user_id` | UUID | Owner of the row |
| `data_key` | TEXT | Storage key identifier |
| `value` | TEXT | JSON-stringified data |
| `updated_at` | TIMESTAMPTZ | Last modification time |

Unique constraint on `(user_id, data_key)`.

**Storage Keys:**

| Key | Content |
|---|---|
| `recomp-profile` | User profile (name, age, height, weights, macros) |
| `recomp-entries-v2` | Array of daily log entries |
| `recomp-sessions-v2` | Array of workout sessions |
| `recomp-templates-v1` | Array of workout templates |
| `recomp-meals-v1` | Array of meal plans |

---

## State Management

### Pattern: Centralized state in `App.jsx` + React Context distribution

- All state lives in the `App` component (no external state library)
- `useState` for every data collection (entries, sessions, templates, meals) and UI state
- `useCallback` for all mutation functions (save*, submit*, start/finish/cancelWorkout)
- `useMemo` for derived data (streak, PRs, milestones, graph data, context object)
- Single `AppContext.Provider` wraps all tabs
- Tabs consume via `useApp()` custom hook (throws if used outside provider)
- No prop drilling — every tab pulls exactly what it needs from context

### State Shape

```
Root (main.jsx)
  ├─ session         — Supabase auth session
  ├─ profile         — user profile object
  └─ passes profile + setProfile to <App>

App (src/App.jsx)
  ├─ entries[]       — daily log data
  ├─ sessions[]      — workout session history
  ├─ templates[]     — workout templates (initialized from DEFAULT_TEMPLATES)
  ├─ meals[]         — meal plans (initialized from DEFAULT_MEALS)
  ├─ tab             — active tab ID
  ├─ form            — daily log form state
  ├─ activeWorkout   — current workout template ID (null when idle)
  ├─ workoutSets     — { exerciseId: [{ weight, reps, done }] }
  ├─ currentExIdx    — current exercise index in active workout
  ├─ newPRs[]        — PRs detected in current session
  ├─ editing*        — various editing state flags
  └─ All wrapped in AppContext.Provider → consumed via useApp()
```

### Persistence Pattern

Every mutation follows: `setState(newData) → save(newData)` — state update is immediate, Supabase sync is async.

### Memoization Strategy

- `TrainTab` and `ProgressTab` wrapped in `memo()` for performance
- All save/action functions use `useCallback` with proper dependency arrays
- Derived computations (`streak`, `prs`, `MILESTONES`, `gd`) use `useMemo`

---

## Component Hierarchy

```
<ErrorBoundary>                          ← catches all React errors
  <Root>                                 ← auth + profile gate
    ├─ <AuthScreen />                    ← no props (uses supabase directly)
    ├─ <Onboarding onComplete onLogout>  ← callbacks from Root
    └─ <App profile setProfile>          ← profile data + setter
        └─ <AppContext.Provider value={ctx}>
            ├─ <TrainTab />              ← useApp() hook
            ├─ <LogTab />               ← useApp() hook
            ├─ <ProgressTab />          ← useApp() hook
            ├─ <ProgramTab />           ← useApp() hook
            └─ <HistoryTab />           ← useApp() hook
```

### Context Shape (everything passed through `useApp()`)

| Category | Values |
|---|---|
| **Data** | `entries`, `sessions`, `templates`, `meals`, `profile`, `today`, `streak`, `prs`, `gd`, `curr`, `MILESTONES` |
| **Setters** | `setEntries`, `setSessions`, `setTemplates`, `setMeals` |
| **Persistence** | `saveEntries`, `saveSessions`, `saveTemplates`, `saveMeals`, `saveProfile` |
| **Workout state** | `activeWorkout`, `setActiveWorkout`, `workoutSets`, `setWorkoutSets`, `currentExIdx`, `setCurrentExIdx`, `newPRs`, `setNewPRs`, `cancelConfirm`, `setCancelConfirm`, `editingSessionId` |
| **Workout actions** | `startWorkout`, `finishWorkout`, `cancelWorkout`, `getPR` |
| **Log form** | `form`, `uf` (update field), `submitLog` |
| **Program editing** | `expandedDay`, `setExpandedDay`, `editingTemplate`, `setEditingTemplate`, `editingMeal`, `setEditingMeal`, `addingTemplate`, `setAddingTemplate`, `addingExercise`, `setAddingExercise`, `addingMeal`, `setAddingMeal` |
| **UI** | `show` (toast), `setTab` |

### Shared UI Components (props-based, no context)

| Component | Props |
|---|---|
| `Card` | `children`, `style`, `onClick` |
| `Inp` | `label`, `value`, `onChange`, `type`, `placeholder`, `unit`, `step`, `style` |
| `Btn` | `children`, `primary`, `onClick`, `disabled`, `small`, `style` |
| `Sel` | `label`, `value`, `onChange`, `options` |
| `Graph` | `data`, `dataKey`, `color`, `label`, `unit`, `height` |
| `Bar` | `value`, `max`, `color`, `h` |
| `Title`, `Sec`, `Tag`, `Row` | Simple display wrappers |

---

## Tab Features

### Train (TrainTab)

- **Auto-selection:** Today's workout selected by day-of-week (Mon=template[0], etc., Sunday=rest)
- **Manual override:** Tap any workout to select
- **Locking:** Once a workout has started/completed, selection locks for the day (1 workout per day)
- **Active workout mode:**
  - Exercise navigator (numbered tabs with color states: active/done/skipped)
  - Per-set weight/reps inputs with DONE/undo buttons
  - Progress bar (completed sets / total sets)
  - PR detection — compares current weight to historical best, flashes gold
  - Skip exercise (auto-fills 0s), Prev/Next navigation
  - Finish Early or Finish Workout
  - Cancel with confirmation (deletes session if editing existing)
- **Session resume:** If a session exists for today + same template, it resumes with sets pre-filled
- **Pre-fill from history:** New sessions pre-fill weight/reps from last session of same template
- **Empty set prevention:** Weight or reps required before marking a set done

### Log (LogTab)

- Form fields: date, weight (required), calories, protein, carbs, fats, steps, sleep, energy (1-10 scale), water, notes
- Date defaults to today
- Upserts by date (updates existing entry for same date, or creates new)
- Entries sorted chronologically after save

### Progress (ProgressTab)

- **Stat Cards:** Current streak, current weight, target weight, session count
- **Activity Heatmap:** 365-day GitHub-style grid
  - 7 rows (Mon–Sun), weeks as columns
  - Month labels on top, day-of-week labels on left
  - Green intensity = workout completion % (0–100%)
  - Purple dim = logged-only day
  - Transparent = no data
  - Responsive with horizontal scroll on narrow screens
- **PR Board:** All personal records across all exercises (highest weight lifted)
- **Weight Milestones:** Timeline with 6 checkpoints (15%, 30%, 50%, 70%, 90%, 100% of goal) — green when achieved
- **Graphs:** SVG line charts for weight, protein, calories, energy trends — with trend arrows
- **Coach Insights:** Auto-generated analysis comparing last 7 vs previous 7 days (weight trend, protein adequacy, consistency)

### Program (ProgramTab)

- **Profile editing:** Inline edit name, age, height, weights, all macros (with EDIT/CANCEL toggle)
- **Workout CRUD:**
  - View all templates with expand/collapse
  - Edit template name, day label, focus, warmup, cooldown
  - Add/edit/remove individual exercises (name, sets, reps, rest, notes)
  - Delete entire workout (blocked if in-progress or used today)
  - Add new workout template
- **Meal CRUD:**
  - View all meals with macro tags
  - Edit meal name, items, cal/protein/carbs/fat
  - Delete meal, add new meal
- **Reset/Clear (with confirmation dialogs):**
  - "Reset Defaults" — restores 6 default templates + 5 default meals
  - "Clear All" — empties everything

### History (HistoryTab)

- Merged reverse-chronological timeline of log entries + workout sessions
- Log entries show: weight, calories, protein, sleep, energy, notes
- Workout sessions show: template name + exercise breakdown (weight×reps per set)
- Delete individual logs (with yes/no confirmation)
- CSV Export: Downloads all data as `recomp-export.csv`

---

## Key Business Rules

1. **1 workout per day:** Selection locks after a workout is completed for that day
2. **Template protection:** Cannot delete a template that is currently active or was used today
3. **Session resume:** Re-opening a completed workout loads existing data for editing
4. **Pre-fill from history:** New sessions auto-fill weight/reps from last session of same template
5. **Sunday = rest day:** No default template selected on Sundays
6. **Modulo cycling:** If fewer templates than weekdays, they cycle (e.g., 3 templates cycle Mon-Wed-Thu-Fri)
7. **PR detection:** Real-time comparison during workout — gold flash on new personal records
8. **Heatmap intensity:** Based on `completedSets / totalSets` from template definition
9. **Offline-capable:** localStorage ensures app works without Supabase connectivity
10. **Destructive action confirmations:** Clear All, Reset Defaults, Cancel Workout, Delete Log all require confirmation
