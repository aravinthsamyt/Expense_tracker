import mongoose from 'mongoose';

export const modelOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform(_document, record) {
      delete record.__v;
      return record;
    },
  },
  toObject: { virtuals: true },
};

export function withUser(schema) {
  schema.add({
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  });
  schema.index({ user: 1, createdAt: -1 });
  return schema;
}
