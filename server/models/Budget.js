import mongoose from 'mongoose';
import { modelOptions, withUser } from './modelOptions.js';

const budgetSchema = withUser(
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 100 },
      category: {
        type: String,
        trim: true,
        maxlength: 80,
        default: 'All categories',
      },
      amount: { type: Number, required: true, min: 0.01 },
      month: {
        type: String,
        match: /^\d{4}-\d{2}$/,
        default: () => new Date().toISOString().slice(0, 7),
      },
    },
    modelOptions,
  ),
);

export default mongoose.models.Budget || mongoose.model('Budget', budgetSchema);
