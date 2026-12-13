import mongoose from 'mongoose';
import { modelOptions, withUser } from './modelOptions.js';

const recurringSchema = withUser(
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 100 },
      amount: { type: Number, min: 0.01 },
      type: { type: String, enum: ['income', 'expense'], default: 'expense' },
      category: { type: String, trim: true, maxlength: 80, default: 'Other' },
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'yearly'],
        default: 'monthly',
      },
      startDate: { type: Date, default: Date.now },
      nextDate: { type: Date },
      paymentMethod: { type: String, trim: true, maxlength: 80, default: 'UPI' },
      active: { type: Boolean, default: true },
      notes: { type: String, trim: true, maxlength: 1000, default: '' },
    },
    modelOptions,
  ),
);

export default mongoose.models.Recurring ||
  mongoose.model('Recurring', recurringSchema);
