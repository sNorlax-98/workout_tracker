import mongoose from 'mongoose';
import Workout from '../models/Workout.js';
import Template from '../models/Template.js';
import asyncHandler from '../utils/asyncHandler.js';

const PAGE_SIZE = 10;

async function ownedWorkout(req, res) {
  const workout = await Workout.findById(req.params.id);
  if (!workout || workout.user.toString() !== req.user.id) {
    res.status(404).json({ message: 'Workout not found.' });
    return null;
  }
  return workout;
}

// GET /api/workouts?status=&page= — history, newest first, paginated
export const list = asyncHandler(async (req, res) => {
  const status = req.query.status;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);

  const query = { user: req.user.id };
  if (status) query.status = status;

  const [total, workouts] = await Promise.all([
    Workout.countDocuments(query),
    Workout.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
  ]);

  res.json({ workouts, total, page, totalPages: Math.ceil(total / PAGE_SIZE) });
});

// POST /api/workouts — start a blank workout or copy one from a template.
// Body: { name?, templateId? } or { name?, exercises? }
export const create = asyncHandler(async (req, res) => {
  const { name, templateId, exercises } = req.body;

  let workoutExercises = [];

  if (templateId) {
    const template = await Template.findOne({
      _id: templateId,
      user: req.user.id,
    });
    if (!template) return res.status(404).json({ message: 'Template not found.' });
    workoutExercises = template.exercises.map((ex) => ({
      key: new mongoose.Types.ObjectId().toString(),
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      targetSets: ex.targetSets,
      targetReps: ex.targetReps,
      sets: Array.from({ length: ex.targetSets || 3 }, () => ({
        key: new mongoose.Types.ObjectId().toString(),
        reps: ex.targetReps || 0,
        weight: ex.targetWeight || 0,
        completed: false,
      })),
    }));
  } else if (Array.isArray(exercises)) {
    // Pre-seeded exercise entries (e.g. "re-run last workout").
    workoutExercises = exercises.map((ex) => ({
      key: new mongoose.Types.ObjectId().toString(),
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      targetSets: ex.targetSets,
      targetReps: ex.targetReps,
      sets: (ex.sets || []).map((s) => ({
        key: new mongoose.Types.ObjectId().toString(),
        reps: s.reps || 0,
        weight: s.weight || 0,
        completed: false,
      })),
    }));
  }

  const workout = await Workout.create({
    user: req.user.id,
    name: name || 'Workout',
    status: 'active',
    exercises: workoutExercises,
  });

  res.status(201).json({ workout });
});

// GET /api/workouts/:id
export const getById = asyncHandler(async (req, res) => {
  const workout = await ownedWorkout(req, res);
  if (!workout) return;
  res.json({ workout });
});

// GET /api/workouts/active — the user's in-progress workout, if any
export const getActive = asyncHandler(async (req, res) => {
  const workout = await Workout.findOne({ user: req.user.id, status: 'active' })
    .sort({ createdAt: -1 })
    .limit(1);
  res.json({ workout });
});

// PATCH /api/workouts/:id — update name, notes, or the full exercises array.
// The client sends the entire exercises array; it is replaced wholesale so
// client-generated `key` fields stay stable across saves.
export const update = asyncHandler(async (req, res) => {
  const workout = await ownedWorkout(req, res);
  if (!workout) return;

  if (req.body.name !== undefined) workout.name = req.body.name;
  if (req.body.notes !== undefined) workout.notes = req.body.notes;

  if (Array.isArray(req.body.exercises)) {
    workout.exercises = req.body.exercises.map((ex) => ({
      key: ex.key || new mongoose.Types.ObjectId().toString(),
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      bodyPart: ex.bodyPart,
      notes: ex.notes,
      targetSets: ex.targetSets,
      targetReps: ex.targetReps,
      sets: (ex.sets || []).map((s) => ({
        key: s.key || new mongoose.Types.ObjectId().toString(),
        reps: Number(s.reps) || 0,
        weight: Number(s.weight) || 0,
        completed: !!s.completed,
      })),
    }));
  }

  await workout.save();
  res.json({ workout });
});

// POST /api/workouts/:id/complete
export const complete = asyncHandler(async (req, res) => {
  const workout = await ownedWorkout(req, res);
  if (!workout) return;

  const startedAt = workout.createdAt || workout.date;
  workout.status = 'completed';
  workout.completedAt = new Date();
  workout.durationSeconds = Math.max(
    0,
    Math.round((workout.completedAt - startedAt) / 1000)
  );
  await workout.save();
  res.json({ workout });
});

// DELETE /api/workouts/:id
export const remove = asyncHandler(async (req, res) => {
  const workout = await ownedWorkout(req, res);
  if (!workout) return;
  await workout.deleteOne();
  res.json({ message: 'Workout deleted.' });
});
