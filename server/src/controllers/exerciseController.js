import Exercise from '../models/Exercise.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/exercises?search=&bodyPart=&equipment=&category=
// The library is global (shared). Custom exercises created by this user are
// also included. Supports a text search across names.
export const list = asyncHandler(async (req, res) => {
  const { search, bodyPart, equipment, category } = req.query;

  // The library is global, plus any exercises this user created.
  let query = {
    $or: [{ createdBy: null }, { createdBy: req.user.id }],
  };

  if (bodyPart) query.bodyPart = bodyPart;
  if (equipment) query.equipment = equipment;
  if (category) query.category = category;
  if (search) {
    // $text must be the sole expression in its $and clause — wrap the base
    // query so that holds.
    query = { $and: [query, { $text: { $search: search } }] };
  }

  const exercises = await Exercise.find(query).sort({ name: 1 }).lean();
  res.json({ exercises });
});

// POST /api/exercises — create a custom exercise
export const create = asyncHandler(async (req, res) => {
  const { name, bodyPart, equipment, category = 'strength', instructions } = req.body;

  if (!name || !bodyPart || !equipment) {
    return res.status(400).json({ message: 'Name, body part and equipment are required.' });
  }

  const exercise = await Exercise.create({
    name,
    bodyPart,
    equipment,
    category,
    instructions,
    createdBy: req.user.id,
  });

  res.status(201).json({ exercise });
});

// GET /api/exercises/:id
export const getById = asyncHandler(async (req, res) => {
  const exercise = await Exercise.findById(req.params.id).lean();
  if (!exercise) return res.status(404).json({ message: 'Exercise not found.' });
  res.json({ exercise });
});
