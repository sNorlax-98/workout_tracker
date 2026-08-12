import Workout from '../models/Workout.js';
import { bestSetAcrossSets, estimateOneRepMax } from '../utils/pr.js';
import asyncHandler from '../utils/asyncHandler.js';

// Load all the user's completed workouts (history sizes are small for an MVP).
// NOTE: we use .lean() for speed, so the `totalVolume` virtual is unavailable —
// compute volume explicitly where needed.
async function completedWorkouts(userId) {
  return Workout.find({ user: userId, status: 'completed' })
    .sort({ createdAt: 1 })
    .lean();
}

// Tonnage for a lean workout document = sum of weight*reps across completed sets.
function workoutVolume(workout) {
  return workout.exercises.reduce(
    (sum, ex) =>
      sum +
      ex.sets.reduce((s, set) => s + (set.completed ? set.weight * set.reps : 0), 0),
    0
  );
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// GET /api/stats/volume?range=week|month|all — total tonnage per period.
export const volume = asyncHandler(async (req, res) => {
  const range = req.query.range || 'week';
  const workouts = await completedWorkouts(req.user.id);

  const buckets = new Map(); // ISO date -> volume

  if (range === 'all') {
    for (const w of workouts) {
      const key = toISODate(startOfDay(new Date(w.date))).slice(0, 7); // YYYY-MM
      buckets.set(key, (buckets.get(key) || 0) + workoutVolume(w));
    }
  } else {
    const days = range === 'month' ? 30 : 7;
    // Pre-fill every day in the window so the chart has zero bars for rest days.
    const today = startOfDay(new Date());
    for (let i = days - 1; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(today.getDate() - i);
      buckets.set(toISODate(day), 0);
    }
    for (const w of workouts) {
      const key = toISODate(startOfDay(new Date(w.date)));
      if (buckets.has(key)) buckets.set(key, buckets.get(key) + workoutVolume(w));
    }
  }

  const series = [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, volume]) => ({ date, volume }));

  res.json({ range, series });
});

// GET /api/stats/prs — best performance per exercise, computed from history.
export const prs = asyncHandler(async (req, res) => {
  const workouts = await completedWorkouts(req.user.id);
  const byExercise = new Map();

  for (const workout of workouts) {
    for (const entry of workout.exercises) {
      const best = bestSetAcrossSets(entry.sets || []);
      if (best.maxWeight <= 0) continue;

      const id = entry.exerciseId.toString();
      if (!byExercise.has(id)) {
        byExercise.set(id, {
          exerciseId: entry.exerciseId,
          exerciseName: entry.exerciseName,
          maxWeight: 0,
          best1RM: 0,
          bestVolume: 0,
          bestSet: null,
          workouts: 0,
          totalSets: 0,
          lastPerformed: null,
        });
      }
      const pr = byExercise.get(id);
      pr.maxWeight = Math.max(pr.maxWeight, best.maxWeight);
      pr.best1RM = Math.max(pr.best1RM, best.best1RM);
      pr.bestVolume = Math.max(pr.bestVolume, best.bestVolume);
      if (!pr.bestSet || best.bestVolume > pr.bestSet.weight * pr.bestSet.reps) {
        pr.bestSet = best.bestSet;
      }
      pr.workouts += 1;
      pr.totalSets += entry.sets.filter((s) => s.completed).length;
      if (!pr.lastPerformed || new Date(workout.date) > new Date(pr.lastPerformed)) {
        pr.lastPerformed = workout.date;
      }
    }
  }

  const list = [...byExercise.values()]
    .sort((a, b) => b.best1RM - a.best1RM)
    .map((pr) => ({
      ...pr,
      best1RM: Math.round(pr.best1RM * 10) / 10,
    }));

  res.json({ prs: list });
});

// GET /api/stats/exercise/:exerciseId — per-session progress for one exercise.
export const exerciseProgress = asyncHandler(async (req, res) => {
  const { exerciseId } = req.params;
  const workouts = await completedWorkouts(req.user.id);

  const points = [];
  for (const workout of workouts) {
    const entry = workout.exercises.find(
      (e) => e.exerciseId.toString() === exerciseId
    );
    if (!entry || !entry.sets.length) continue;
    const best = bestSetAcrossSets(entry.sets);
    if (best.maxWeight <= 0) continue;
    points.push({
      date: workout.date,
      maxWeight: best.maxWeight,
      best1RM: Math.round(best.best1RM * 10) / 10,
      volume: entry.sets.reduce(
        (sum, s) => sum + (s.completed ? s.weight * s.reps : 0),
        0
      ),
    });
  }

  res.json({ exerciseId, points });
});

// GET /api/stats/estimated1rm — convenience estimate for a single set.
// Body: { weight, reps }
export const estimated1rm = asyncHandler(async (req, res) => {
  const { weight = 0, reps = 0 } = req.body || {};
  res.json({ estimated1RM: estimateOneRepMax(Number(weight), Number(reps)) });
});
