import mongoose from 'mongoose';
import { modelOptions, withUser } from './modelOptions.js';

const categorySchema = withUser(
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 80 },
      type: {
        type: String,
        enum: ['income', 'expense', 'both'],
        default: 'expense',
      },
      color: { type: String, trim: true, default: '#9c8af7' },
      icon: { type: String, trim: true, default: '' },
    },
    modelOptions,
  ),
);

export default mongoose.models.Category ||
  mongoose.model('Category', categorySchema);
