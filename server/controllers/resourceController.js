import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';
import {
  allowedFields,
  resourceModels,
  serializeRecord,
} from '../services/resourceService.js';

function parseDate(value, field) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, `Invalid ${field} date`);
  }
  return date;
}

function buildFilter(path, query, userId) {
  const filter = { user: userId };

  if (path !== 'transactions') {
    return filter;
  }

  if (query.type) {
    if (!['income', 'expense'].includes(query.type)) {
      throw new ApiError(400, 'Type must be income or expense');
    }
    filter.type = query.type;
  }
  if (query.category) filter.category = String(query.category);
  if (query.from || query.to) {
    filter.date = {};
    if (query.from) filter.date.$gte = parseDate(query.from, 'from');
    if (query.to) filter.date.$lte = parseDate(query.to, 'to');
    if (
      filter.date.$gte &&
      filter.date.$lte &&
      filter.date.$gte > filter.date.$lte
    ) {
      throw new ApiError(400, 'The from date must be before the to date');
    }
  }
  if (query.search) {
    const escapedSearch = String(query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: escapedSearch, $options: 'i' };
  }

  return filter;
}

function assertValidId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new ApiError(400, 'Invalid record ID');
  }
}

export async function listRecords(req, res) {
  const Model = resourceModels[req.params.resource];
  if (!Model) throw new ApiError(404, 'Endpoint not found');

  const filter = buildFilter(req.params.resource, req.query, req.user._id);
  const sort = req.params.resource === 'transactions' ? { date: -1 } : { createdAt: -1 };
  const records = await Model.find(filter).sort(sort).limit(500);
  return res.json({ data: records.map(serializeRecord) });
}

export async function createRecord(req, res) {
  const Model = resourceModels[req.params.resource];
  if (!Model) throw new ApiError(404, 'Endpoint not found');

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'A JSON object is required');
  }
  if (mongoose.connection.readyState !== 1) {
    throw new ApiError(
      503,
      'Database connection is unavailable. Check MongoDB and try again.',
    );
  }

  const record = new Model({
    ...allowedFields(Model, body),
    user: req.user._id,
  });
  await record.save();
  return res.status(201).json({ data: serializeRecord(record) });
}

export async function updateRecord(req, res) {
  const Model = resourceModels[req.params.resource];
  if (!Model) throw new ApiError(404, 'Endpoint not found');
  assertValidId(req.params.id);

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'A JSON object is required');
  }

  const record = await Model.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!record) throw new ApiError(404, 'Record not found');

  record.set(allowedFields(Model, body));
  await record.save();
  return res.json({ data: serializeRecord(record) });
}

export async function deleteRecord(req, res) {
  const Model = resourceModels[req.params.resource];
  if (!Model) throw new ApiError(404, 'Endpoint not found');
  assertValidId(req.params.id);

  const record = await Model.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!record) throw new ApiError(404, 'Record not found');

  return res.json({ message: 'Deleted' });
}
