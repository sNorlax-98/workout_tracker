import mongoose from 'mongoose';

export const CATEGORIES = ['strength', 'cardio', 'mobility', 'stretch'];

export const BODY_PARTS = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'legs',
  'glutes',
  'core',
  'full body',
  'cardio',
];

export const EQUIPMENT = [
  'barbell',
  'dumbbell',
  'machine',
  'cable',
  'bodyweight',
  'kettlebell',
  'band',
  'other',
];

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, enum: CATEGORIES, default: 'strength', index: true },
    bodyPart: { type: String, enum: BODY_PARTS, required: true, index: true },
    equipment: { type: String, enum: EQUIPMENT, required: true, index: true },
    instructions: { type: String, trim: true, maxlength: 2000 },
    // Set when a user creates a custom exercise. Global library entries stay null.
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  },
  { timestamps: true }
);

exerciseSchema.index({ name: 'text' });
// One library entry per name (createdBy null), and no duplicate custom
// exercises per user. Two different users may both add a custom "Sled Push".
exerciseSchema.index({ name: 1, createdBy: 1 }, { unique: true });

export default mongoose.model('Exercise', exerciseSchema);
