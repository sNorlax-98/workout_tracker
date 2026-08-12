import mongoose from 'mongoose';

const setSchema = new mongoose.Schema(
  {
    key: { type: String, default: null },
    reps: { type: Number, default: 0, min: 0 },
    weight: { type: Number, default: 0, min: 0 },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const exerciseEntrySchema = new mongoose.Schema(
  {
    key: { type: String, default: null },
    exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', required: true },
    // Snapshot of the exercise name so history stays readable even if the
    // exercise is later edited/removed.
    exerciseName: { type: String, required: true, trim: true },
    bodyPart: { type: String, default: 'other' },
    notes: { type: String, trim: true, maxlength: 500 },
    targetSets: { type: Number, min: 0 },
    targetReps: { type: Number, min: 0 },
    sets: [setSchema],
  },
  { _id: true }
);

const workoutSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, trim: true, maxlength: 100, default: 'Workout' },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'completed'], default: 'active', index: true },
    notes: { type: String, trim: true, maxlength: 1000 },
    exercises: [exerciseEntrySchema],
    durationSeconds: { type: Number, default: 0 },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Total tonnage for a workout = sum of weight*reps across all completed sets.
workoutSchema.virtual('totalVolume').get(function () {
  return this.exercises.reduce(
    (sum, ex) =>
      sum +
      ex.sets.reduce(
        (s, set) => s + (set.completed ? set.weight * set.reps : 0),
        0
      ),
    0
  );
});

workoutSchema.set('toJSON', { virtuals: true });
workoutSchema.set('toObject', { virtuals: true });

export default mongoose.model('Workout', workoutSchema);
