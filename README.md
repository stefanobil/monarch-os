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

## Status — Phase 1 (foundation)

This is a **local-first** build: it runs entirely in the browser and saves your
data on your device (no account, no keys, no backend to set up). The data layer
is isolated so a real backend (Supabase + auth + row-level security) can be
added later without rewriting the UI.

**Implemented**

- **Character system** — name, level, rank (E → MONARCH), total XP.
- **XP / Level / Rank engine** — balanced quadratic curve, fully unit-tested.
- **Six attributes** (Body, Mind, Wealth, Creation, Discipline, Aura).
- **`/goal` command** — type an objective; it's decomposed into an attribute
  and a realistic starter set of quests (rule-based today; AI-backed later).
- **Quests** — one-tap completion, difficulty-based XP, goal linkage,
  animated XP feedback and level-up celebration.
- **Home dashboard** — who am I / what am I building / what to do now / progress.
- **Kingdom map** — the six territories, each with its own level and progress.
- **Profile** — stats, rank ladder, settings, local data reset.
- **Mobile-first** premium dark UI.

**Roadmap** (see the product brief): Phase 2 habits & streaks & analytics ·
Phase 3 real AI planner/review · Phase 4 Boss Battles, Shadow Army, achievements.

---

## Run it

```bash
npm install
npm run dev        # start the app (http://localhost:5173)
```

Other scripts:

```bash
npm run test       # unit tests (XP engine + /goal decomposition)
npm run typecheck  # TypeScript, no emit
npm run build      # production build
npm run preview    # preview the production build
```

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
