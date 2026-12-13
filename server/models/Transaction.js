import mongoose from 'mongoose';
import { modelOptions, withUser } from './modelOptions.js';

const transactionSchema = withUser(
  new mongoose.Schema(
    {
      title: { type: String, required: true, trim: true, maxlength: 100 },
      amount: { type: Number, required: true, min: 0.01 },
      type: { type: String, required: true, enum: ['income', 'expense'] },
      category: { type: String, required: true, trim: true, maxlength: 80 },
      date: { type: Date, default: Date.now },
      paymentMethod: { type: String, trim: true, maxlength: 80, default: 'UPI' },
      notes: { type: String, trim: true, maxlength: 1000, default: '' },
      tags: { type: [String], default: [] },
    },
    modelOptions,
  ),
);

transactionSchema.index({ user: 1, date: -1 });

export default mongoose.models.Transaction ||
  mongoose.model('Transaction', transactionSchema);
