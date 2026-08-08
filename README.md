# MONARCH OS ⚔

> **Build Your Kingdom.**
> An AI-powered personal operating system that turns your vision into daily
> execution — a real-life RPG for the person you want to become.

MONARCH OS is not a task manager. It follows one spine:

```
VISION → GOALS → QUESTS → TASKS → XP → ATTRIBUTES → LEVELS → RANK → EVOLUTION
```

Every meaningful action connects back to a goal (the `/goal` principle), so you
always know **what to do next and why it matters**.

---

## Status — Phases 1 & 2 complete

This is a **local-first** build: it runs entirely in the browser and saves your
data on your device (no account, no keys, no backend to set up). The data layer
is isolated so a real backend (Supabase + auth + row-level security) can be
added later without rewriting the UI.

**Phase 1 — foundation**

- **Character system** — name, level, rank (E → MONARCH), total XP.
- **XP / Level / Rank engine** — balanced quadratic curve, fully unit-tested.
- **Six attributes** (Body, Mind, Wealth, Creation, Discipline, Aura).
- **`/goal` command** — type an objective; it's decomposed into an attribute
  and a realistic starter set of quests (rule-based today; AI-backed later).
- **Quests** — one-tap completion, difficulty-based XP, goal linkage,
  animated XP feedback and level-up celebration.
- **Home dashboard**, **Kingdom map**, **Profile**, mobile-first dark UI.

**Phase 2 — consistency & progression**

- **Habits** — daily or weekly (N-times-per-week) recurring commitments, each
  with an attribute, XP reward, and optional goal link.
- **Streaks** — current and best streak per habit, with a forgiving rule
  (an as-yet-undone *today* never shows your streak as broken). Fully tested.
- **Weekly pulse analytics** — last-7-days XP chart, completion rate, quests
  completed, best day.
- **Goal hierarchy** — goals grouped by horizon (Vision → Annual → 90-day →
  Monthly → Weekly), movable between levels.

**Roadmap** (see the product brief): Phase 3 real AI planner/review ·
Phase 4 Boss Battles, Shadow Army, achievements.

---

## Run it

```bash
npm install
npm run dev        # start the app (http://localhost:5173)
```

Other scripts:

```bash
npm run test       # unit tests (XP engine, /goal, habits, analytics)
npm run typecheck  # TypeScript, no emit
npm run build      # production build
npm run build:web  # single self-contained index.html (shareable, no server)
npm run preview    # preview the production build
```

`npm run build:web` inlines all JS/CSS into one `dist/index.html` you can open
by double-clicking or host anywhere — handy for sharing a working demo.

## Tech

React · TypeScript · Vite · Tailwind CSS · Zustand (with `localStorage`
persistence). Pure, testable domain logic lives in `src/lib/`.

## Project layout

```
src/
  types/         domain model (Goal, Quest, Profile, attributes …)
  lib/           xp engine, /goal decomposition, constants, utils (+ tests)
  store/         Zustand save-file store and actions
  components/    reusable UI (QuestCard, RankBadge, /goal, feedback …)
  screens/       Home · Goals · Quests · Kingdom · Profile
```

---

*Every feature answers one question: "Does this help the user become who they
said they wanted to become?"*
