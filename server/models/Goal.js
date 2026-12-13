import mongoose from 'mongoose';
import { modelOptions, withUser } from './modelOptions.js';

const goalSchema = withUser(
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 100 },
      target: { type: Number, required: true, min: 0.01 },
      saved: { type: Number, min: 0, default: 0 },
      targetDate: { type: Date },
    },
    modelOptions,
  ),
);

export default mongoose.models.Goal || mongoose.model('Goal', goalSchema);
