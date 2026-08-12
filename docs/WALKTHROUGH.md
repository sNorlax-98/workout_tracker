# Workout_tracker — User Guide & Walkthrough

Workout_tracker is a HEVY-style workout tracker: log every set, rep, and weight at the gym, reuse workout templates, time your rests, and watch your volume and personal records climb.

This guide walks you through the whole thing — from a fresh install to your first logged workout.

---

## Features at a glance

- **Exercise library** — 86 exercises out of the box, searchable and filterable by body part & equipment, plus your own custom exercises
- **Workout logging** — start blank or from a template, add exercises, tap sets done as you finish them
- **Rest timer** — auto-starts when you finish a set; beeps when it's time to lift again
- **Templates** — build a plan once (e.g. "Push Day"), start it in one tap
- **History** — every past workout, with full set details; re-run or delete
- **Stats** — weekly/monthly/all-time volume chart, PR leaderboard with estimated 1RM

---

## Before you start

- **Node.js 18+** (tested on Node 24)
- Nothing else. No MongoDB, no Docker, no accounts.

---

## First run (about 5 minutes)

```bash
# 1. Install everything
npm run setup

# 2. Start the app
npm run dev
```

Then open **http://localhost:5173** in your browser.

**First-boot note:** the first time the backend starts, it downloads a ~600 MB MongoDB binary (needs internet once). After that, every start is instant. Be patient on the very first run.

Once the app loads:

1. Click **Sign up** and create an account (any name/email/password).
2. You land on the **Dashboard**.

---

## Your first workout

1. On the **Dashboard**, click **Start Workout** (or pick a template if you made one).
2. You're on the **Workout** screen. Click **Add exercise**, search for e.g. "Bench Press", and tap it.
3. Each exercise gets a row of sets. Fill in **Weight** and **Reps**, then tap the **checkmark** when you finish the set.
4. Marking a set done pops the **rest timer**. Pick 60/90/120/180 seconds, or just close it.
5. Add more sets with **+ Add set**, add more exercises the same way.
6. When you're done, hit **Complete workout**.

You'll land on a summary of the workout. That's it — it's now in your **History** and feeding your **Stats**.

> 💡 Tip: Your workout auto-saves as you type. You can close the browser and come back — the workout is still in progress when you return.

---

## Going deeper

### Templates — plan once, reuse forever

- **History → Templates → New template** (or the Dashboard's **Manage templates**).
- Give it a name (e.g. "Push Day"), add exercises, set target **sets / reps / weight**.
- **Save**, then start the template from the Dashboard or the Workout screen — it pre-fills all the sets.

### Exercise library

- **Exercises** in the sidebar: search, filter by body part / equipment, click any exercise for its PR card and progress chart.
- **Add custom** to create an exercise not in the library.

### History

- Every completed workout is listed, newest first. Open one to see every set, **Re-run** it (starts a fresh copy as an active workout), or **Delete** it.

### Stats

- **Stats → Volume** charts total weight lifted per day/week with a Week / Month / All-time toggle.
- **Personal records** ranks your best lifts by estimated 1RM — click one to see its progress over time.

---

## How your data is stored

Out of the box the app runs an **embedded MongoDB that saves to disk** on this machine (`server/.data/mongodb`). Your account, workouts, and templates survive backend restarts — start `npm run dev` again and everything is right where you left it. No setup, no account.

- **First start** downloads a ~600MB MongoDB binary once (needs internet). Later starts are instant.
- **Reset everything** by deleting the `server/.data` folder (stops the backend first).

Your data lives on this machine, so the same device (and only that device) gets it automatically. If you want your data on another machine or a managed database, point the app at a real MongoDB instead:

**Option A — MongoDB Atlas (free cloud):**

1. Create a free cluster at https://www.mongodb.com/atlas (no card required).
2. Copy its connection string, e.g. `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/`.
3. Create `server/.env` (copy from `server/.env.example`) and set:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/workout_tracker
   ```
4. Restart the backend (`Ctrl+C` then `npm run dev`).

**Option B — local MongoDB:**

1. Install MongoDB Community from mongodb.com.
2. Set `MONGODB_URI=mongodb://localhost:27017/workout_tracker` in `server/.env`.
3. Restart the backend.

No code changes needed either way — the app just reads `MONGODB_URI`.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `EADDRINUSE ... :5000` on start | Something already holds port 5000 (often a leftover node process). Run `netstat -ano \| findstr :5000`, kill that PID (`taskkill /F /PID <pid>`), and start again. |
| Slow first boot / big download | Normal — it's fetching the MongoDB binary once. Later starts are instant. |
| My workouts/account disappeared | If you never set `MONGODB_URI`, delete `server/.data` to reset (or the embedded data dir was corrupted by a force-kill — stop everything, delete `server/.data`, restart). With a custom `MONGODB_URI`, check that database is reachable. |
| App loads but API calls fail | Make sure the backend is actually running (the `npm run dev` window should show `API listening on http://localhost:5000`). |
| Ports 5000/5173 already in use | Something else is using them. Stop that app, or set a different port in `server/.env` (`PORT=5001`) and update the proxy in `client/vite.config.js` to match. |

---

## What's under the hood (for the curious)

- **Backend:** Node + Express + Mongoose (REST API on `:5000`), JWT auth, bcrypt password hashing.
- **Frontend:** React + Vite on `:5173`, Tailwind for styling, Recharts for charts, axios for API calls.
- **Personal records** are computed from your history (not stored), so they stay correct even if you edit or delete old workouts.
- Full API reference and architecture notes live in `CLAUDE.md` at the repo root.
