import mongoose from 'mongoose';
import { modelOptions } from './modelOptions.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      match: /^\S+@\S+\.\S+$/,
    },
    password: { type: String, required: true, select: false },
    currency: { type: String, default: 'INR', trim: true },
    dateFormat: { type: String, default: 'DD/MM/YYYY', trim: true },
  },
  modelOptions,
);

export default mongoose.models.User || mongoose.model('User', userSchema);
