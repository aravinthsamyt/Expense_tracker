import mongoose from 'mongoose';
import { modelOptions, withUser } from './modelOptions.js';

const notificationSchema = withUser(
  new mongoose.Schema(
    {
      title: { type: String, trim: true, maxlength: 120, default: '' },
      message: { type: String, required: true, trim: true, maxlength: 1000 },
      type: { type: String, trim: true, default: 'info' },
      read: { type: Boolean, default: false },
      link: { type: String, trim: true, default: '' },
    },
    modelOptions,
  ),
);

export default mongoose.models.Notification ||
  mongoose.model('Notification', notificationSchema);
