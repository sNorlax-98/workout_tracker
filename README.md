# Workout_tracker — MERN Workout Tracker

A HEVY-style workout tracker built on the MERN stack. Log sets/reps/weight during workouts, browse a 90+ exercise library, use reusable templates, get a rest timer, and track personal records + volume with charts.

> 🚀 **New here?** Read the [User Guide & Walkthrough](docs/WALKTHROUGH.md) — step-by-step from first run to your first logged workout.

## Features

- **Auth** — register / login with JWT + bcrypt
- **Exercise library** — 90+ seeded exercises, searchable + filterable by body part and equipment, plus custom exercises
- **Workout logging** — start blank or from a template; add exercises; log weight × reps per set with a "done" toggle; auto-rest-timer; live volume/elapsed progress
- **Templates** — reusable plans with target sets/reps/weight, one-tap start
- **History** — paginated past workouts, per-workout detail, re-run or delete
- **Stats** — weekly/monthly/all-time volume chart, PR leaderboard with estimated 1RM (Epley), per-exercise progress charts
- **Personal records** — computed on the fly from history (max weight, best e1RM, best set)

## Stack

- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs
- **Frontend:** React 18, Vite, React Router, Tailwind CSS, Recharts, Axios

## Prerequisites

- Node.js 18+ (tested on 24)

## Setup & Run

```bash
npm run setup   # installs server + client dependencies
npm run dev     # starts backend (:5000) + frontend (:5173)
```

Then open **http://localhost:5173**, register a user, and start logging.

## Database

Out of the box the backend runs an **embedded MongoDB** (`mongodb-memory-server`) — zero install, no account. It writes its data to `server/.data/mongodb` and **persists across backend restarts on this machine**, so your accounts, workouts, and templates stay put.

1. **First start downloads a ~600MB MongoDB binary** (needs internet once; subsequent starts are instant).
2. **Your data lives on disk** at `server/.data/` (git-ignored). Delete that folder to factory-reset.

For a different database, copy `server/.env.example` to `server/.env` and set `MONGODB_URI` to any MongoDB (local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster). Restart the backend. No code changes needed.

```env
# server/.env
PORT=5000
JWT_SECRET=some-long-random-string
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/workout_tracker
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run setup` | Install server + client deps |
| `npm run dev` | Run backend + frontend together |
| `npm run dev:server` | Backend only |
| `npm run dev:client` | Frontend only |

## API Overview

All routes live under `/api` and require `Authorization: Bearer <token>` (except register/login).

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT + user |
| GET | `/api/auth/me` | Current user |
| GET | `/api/exercises` | Library (filters: `search`, `bodyPart`, `equipment`, `category`) |
| POST | `/api/exercises` | Create custom exercise |
| GET | `/api/workouts` | History (paginated, `status`, `page`) |
| POST | `/api/workouts` | Start workout (`templateId` or blank) |
| PATCH | `/api/workouts/:id` | Update name/notes/sets |
| POST | `/api/workouts/:id/complete` | Complete a workout |
| GET/POST/PATCH/DELETE | `/api/templates` | Template CRUD |
| GET | `/api/stats/volume` | Volume series (`range=week\|month\|all`) |
| GET | `/api/stats/prs` | Personal records |
| GET | `/api/stats/exercise/:exerciseId` | Per-session progress |

## Project Structure

```
server/src/     Express app, models, controllers, routes, seed data
client/src/     React app: pages, components, contexts, api client
```

## Notes

- Personal records and 1RM estimates are computed from completed workouts, so they stay correct as you edit/delete history.
- Data persists across backend restarts on this machine (see Database above). Restart the machine or copy `server/.data` to a new device to take your data with you.
