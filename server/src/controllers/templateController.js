import Template from '../models/Template.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/templates
export const list = asyncHandler(async (req, res) => {
  const templates = await Template.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json({ templates });
});

// POST /api/templates — body: { name, exercises: [{exerciseId, targetSets, targetReps, targetWeight}] }
export const create = asyncHandler(async (req, res) => {
  const { name, exercises } = req.body;

  if (!name || !Array.isArray(exercises) || exercises.length === 0) {
    return res.status(400).json({ message: 'A name and at least one exercise are required.' });
  }

  const template = await Template.create({
    user: req.user.id,
    name,
    exercises: exercises.map((ex) => ({
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      targetSets: ex.targetSets,
      targetReps: ex.targetReps,
      targetWeight: ex.targetWeight,
    })),
  });

  res.status(201).json({ template });
});

// GET /api/templates/:id
export const getById = asyncHandler(async (req, res) => {
  const template = await Template.findOne({ _id: req.params.id, user: req.user.id });
  if (!template) return res.status(404).json({ message: 'Template not found.' });
  res.json({ template });
});

// PATCH /api/templates/:id
export const update = asyncHandler(async (req, res) => {
  const template = await Template.findOne({ _id: req.params.id, user: req.user.id });
  if (!template) return res.status(404).json({ message: 'Template not found.' });

  if (req.body.name !== undefined) template.name = req.body.name;
  if (Array.isArray(req.body.exercises)) {
    template.exercises = req.body.exercises.map((ex) => ({
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      targetSets: ex.targetSets,
      targetReps: ex.targetReps,
      targetWeight: ex.targetWeight,
    }));
  }

  await template.save();
  res.json({ template });
});

// DELETE /api/templates/:id
export const remove = asyncHandler(async (req, res) => {
  const template = await Template.findOne({ _id: req.params.id, user: req.user.id });
  if (!template) return res.status(404).json({ message: 'Template not found.' });
  await template.deleteOne();
  res.json({ message: 'Template deleted.' });
});
