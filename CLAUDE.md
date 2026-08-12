# Workout_tracker — MERN Workout Tracker

A HEVY-style workout tracker (MERN stack). Log sets/reps/weight during workouts, browse a seeded exercise library, use reusable templates, rest-timer between sets, and track personal records + volume with charts.

Built in one session from an empty directory. Verified end-to-end (backend API suite + client production build).

## Stack

- **Server:** Node + Express 4, Mongoose 8, `jsonwebtoken`, `bcryptjs`, `mongodb-memory-server`
- **Client:** React 18, Vite 5, React Router 6, Tailwind 3, Recharts, Axios, lucide-react
- **Ports:** backend `:5000`, Vite `:5173` (dev proxy forwards `/api` → `:5000`)

## Commands

```bash
npm run setup        # install server + client deps (first time)
npm run dev          # run backend + frontend together
npm run dev:server   # backend only
npm run dev:client   # frontend only
npm run build        # client production build (in client/)
```

## Database

- Default: **embedded MongoDB via `mongodb-memory-server`** — zero install, no account, **persists to disk** at `server/.data/mongodb`. Data survives backend restarts on this machine.
- `MONGODB_URI` env var overrides it (see `server/.env.example`) — point at a local install or Atlas instead. No code changes needed.
- On boot, `config/db.js` opens the data dir with WiredTiger (`instance: { dbPath, storageEngine: 'wiredTiger' }`) and **auto-seeds the exercise library only if empty** (idempotent) — so a restart never duplicates or wipes data.
- First boot downloads a ~600MB mongod binary → cached at `~/.cache/mongodb-binaries`.
- Exercise library auto-seeds when empty — 86 exercises from `server/src/data/exercises.js`.
- Delete `server/.data` to factory-reset. The embedded mongod must not run while the data dir is open by another instance.
- ⚠️ **Force-killing the backend (`taskkill /T /F`) can orphan mongod, which then locks `server/.data/mongodb` and later concurrent starts corrupt the store** (seen: exercise library tripled to 258). Fixes in place: a unique `{name, createdBy}` index on Exercise + resilient `seedIfEmpty` (insert `ordered:false`, swallow dup-key 11000). Recover from corruption by stopping everything and deleting `server/.data`.
- Persistence is verified by `server/scripts/persist-check.mjs` (`create` then restart then `verify`).

## Project structure

```
server/src/
  index.js               entry: express app, routes, port-error handler
  config/db.js           MONGODB_URI or mongodb-memory-server + auto-seed
  models/                User, Exercise, Workout, Template
  controllers/           auth, exercise, workout, template, stats
  routes/                authRoutes, exerciseRoutes, workoutRoutes, templateRoutes, statsRoutes
  middleware/            auth (JWT), errorHandler
  utils/                 jwt, pr (1RM/PR math), asyncHandler
  data/exercises.js      86-exercise seed library
client/src/
  main.jsx, App.jsx, index.css, constants.js, utils.js
  api/client.js          axios instance + Bearer interceptor
  context/               AuthContext, WorkoutContext
  components/            Layout, Modal, ExercisePicker, SetRow, RestTimer, VolumeChart, ProgressLineChart, EmptyState
  pages/                 Login, Register, Dashboard, ActiveWorkout, ExerciseLibrary, ExerciseDetail,
                         History, WorkoutDetail, Templates, TemplateForm, Stats
  hooks/                 useRestTimer
```

## Key conventions & gotchas (read before changing)

1. **Stable `key` fields:** every set and exercise-entry inside a Workout carries a client-generated `key`. The client PATCHes the whole `exercises` array; the server preserves `key`. If keys change, React remounts inputs and the user loses focus mid-typing. Never switch a subdoc's `key`.
2. **`totalVolume` is a Mongoose virtual — it does NOT exist on `.lean()` docs.** The stats controller loads workouts with `.lean()` and computes volume explicitly via `workoutVolume()`. Do not read `w.totalVolume` on lean results.
3. **PRs / estimated 1RM are computed on demand** from completed workouts — nothing is stored. Epley formula: `weight * (1 + reps/30)`, reps floored at 2. Stays correct as history changes.
4. **Route order matters:** `/workouts/active` is declared before `/workouts/:id`.
5. **Exercise library is global + per-user:** shared entries have `createdBy: null`; custom ones `createdBy: <userId>`. `$text` search wraps the base query in an `$and` clause (it must be the sole clause).
6. **Auth:** JWT stored in localStorage; axios request interceptor attaches `Authorization: Bearer`; 401 response clears the token.
7. **Workout completion:** server computes `durationSeconds` = `completedAt - createdAt`. A workout completed instantly will have 0s duration (expected, not a bug).

## API overview

All under `/api`, require `Authorization: Bearer <token>` except register/login.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login`, GET `/auth/me` | Auth |
| GET | `/exercises` | Library (`search`, `bodyPart`, `equipment`, `category` query) |
| POST | `/exercises` | Create custom exercise |
| GET/POST | `/workouts` | History (paginated `?status=&page=`) / start workout (`templateId` or blank) |
| GET | `/workouts/active` | Current in-progress workout |
| GET/PATCH/DELETE | `/workouts/:id` | Detail / update sets+notes+name / delete |
| POST | `/workouts/:id/complete` | Finish a workout |
| GET/POST/PATCH/DELETE | `/templates` | Template CRUD |
| GET | `/stats/volume?range=week\|month\|all` | Tonnage series |
| GET | `/stats/prs` | Personal records (computed) |
| GET | `/stats/exercise/:exerciseId` | Per-session progress points |

## Data models (summary)

- **User:** name, email (unique), passwordHash
- **Exercise:** name, category, bodyPart, equipment, instructions?, createdBy?
- **Workout:** user, name, date, status (`active`/`completed`), notes?, exercises[] (each: key, exerciseId, exerciseName snapshot, targetSets/targetReps, sets[] {key, reps, weight, completed}), durationSeconds, completedAt
- **Template:** user, name, exercises[] (exerciseId, exerciseName, targetSets, targetReps, targetWeight)

## Verification notes

- Backend: end-to-end Python suite passed — register→login→template→start workout→log sets→complete→history→PRs→volume→per-exercise progress→delete. PR math spot-checked (`82.5kg × 8` → e1RM `104.5`).
- Client: `vite build` passes (2460 modules). The bundle-size warning is just Recharts; not an error.

## Windows dev-machine caveats

- Force-killing the `npm run dev` process tree (not `Ctrl+C`) can orphan child node/mongod processes still holding `:5000` → `EADDRINUSE` on the next start. If you see that, find the leftover PID (`netstat -ano | findstr :5000`) and kill it. The server now logs a clear port-bind error instead of crashing silently.
- `npm run dev` runs npm with `INIT_CWD` set, which changes where `mongodb-memory-server` looks for its cached binary (it downloaded to `~/.cache/mongodb-binaries` under `npm run dev`, vs `node_modules/.cache` when launched directly). The binary is now cached; if it ever re-downloads ~600MB after a cache clear, that's expected.
