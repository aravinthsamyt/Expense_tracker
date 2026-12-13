import Category from '../models/Category.js';
import Budget from '../models/Budget.js';
import Goal from '../models/Goal.js';
import Notification from '../models/Notification.js';
import Recurring from '../models/Recurring.js';
import Transaction from '../models/Transaction.js';

export const resourceModels = {
  transactions: Transaction,
  categories: Category,
  budgets: Budget,
  goals: Goal,
  recurring: Recurring,
  notifications: Notification,
};

export function serializeRecord(record) {
  const data = record.toObject({ virtuals: true });
  data.id = record._id.toString();
  data._id = record._id.toString();
  delete data.__v;
  return data;
}

export function allowedFields(model, body) {
  return Object.fromEntries(
    Object.entries(body).filter(
      ([key]) =>
        key !== '_id' &&
        key !== 'id' &&
        key !== 'user' &&
        key !== 'createdAt' &&
        key !== 'updatedAt' &&
        key !== '__v' &&
        Boolean(model.schema.path(key)),
    ),
  );
}
