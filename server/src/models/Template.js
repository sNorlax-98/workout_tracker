import mongoose from 'mongoose';

const templateExerciseSchema = new mongoose.Schema(
  {
    exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', required: true },
    exerciseName: { type: String, required: true, trim: true },
    targetSets: { type: Number, min: 0 },
    targetReps: { type: Number, min: 0 },
    targetWeight: { type: Number, min: 0 },
  },
  { _id: true }
);

const templateSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    exercises: [templateExerciseSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Template', templateSchema);
