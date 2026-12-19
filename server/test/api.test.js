import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { after, before, test } from 'node:test';

process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-tests';

const [{ default: app }, { default: User }, resourceService, transactionModule] =
  await Promise.all([
    import('../app.js'),
    import('../models/User.js'),
    import('../services/resourceService.js'),
    import('../models/Transaction.js'),
  ]);
const { resourceModels } = resourceService;
const Transaction = transactionModule.default;
const ownerId = new mongoose.Types.ObjectId();
const owner = {
  _id: ownerId,
  name: 'Test User',
  email: 'test@example.com',
  currency: 'INR',
  dateFormat: 'DD/MM/YYYY',
  password: '',
  save: async () => owner,
};
const authToken = jwt.sign({ id: ownerId.toString() }, process.env.JWT_SECRET);
const samples = {
  transactions: {
    title: 'Groceries',
    amount: 25,
    type: 'expense',
    category: 'Food',
  },
  categories: { name: 'Food' },
  budgets: { name: 'Monthly', amount: 500 },
  goals: { name: 'Holiday', target: 1000 },
  recurring: { name: 'Rent' },
  notifications: { message: 'Budget update' },
};

let server;
let baseUrl;
const restore = [];

function replace(target, key, value) {
  const original = target[key];
  restore.push(() => {
    if (original === undefined) delete target[key];
    else target[key] = original;
  });
  target[key] = value;
}

function makeRecord(Model, values = {}) {
  return new Model({
    ...values,
    user: ownerId,
  });
}

before(async () => {
  const password = await bcrypt.hash('correct-horse-battery', 4);
  const loginUser = { ...owner, password };

  replace(mongoose.connection, 'readyState', 1);
  replace(User, 'findById', async () => owner);
  replace(User, 'findOne', () => ({
    select: async () => loginUser,
  }));
  replace(User, 'create', async (values) => ({
    ...owner,
    ...values,
    _id: ownerId,
  }));
  replace(Transaction, 'aggregate', async (pipeline) =>
    pipeline[0].$match.type === 'expense'
      ? [{ _id: 'Food', total: 25 }]
      : [
          { _id: 'income', total: 100 },
          { _id: 'expense', total: 25 },
        ],
  );
  replace(Transaction, 'countDocuments', async () => 2);

  for (const [resource, Model] of Object.entries(resourceModels)) {
    replace(Model, 'find', (filter) => {
      assert.equal(String(filter.user), ownerId.toString());
      return {
        sort() {
          this.filter = filter;
          return this;
        },
        limit: async () => [makeRecord(Model, samples[resource])],
        filter,
      };
    });
    replace(Model, 'findOne', async (filter) => {
      assert.equal(String(filter.user), ownerId.toString());
      return makeRecord(Model, samples[resource]);
    });
    replace(Model, 'findOneAndDelete', async (filter) => {
      assert.equal(String(filter.user), ownerId.toString());
      return makeRecord(Model, samples[resource]);
    });
    replace(Model.prototype, 'save', async function save() {
      await this.validate();
      return this;
    });
  }

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  for (const undo of restore.reverse()) undo();
});

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.auth === false
        ? {}
        : { Authorization: `Bearer ${authToken}` }),
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  return { response, body: await response.json() };
}

test('health, authentication, and profile endpoints retain their response shapes', async () => {
  const health = await request('/health', { auth: false });
  assert.equal(health.response.status, 200);
  assert.equal(health.body.storage, 'mongodb');
  assert.ok(['connected', 'disconnected'].includes(health.body.database));

  const registered = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'Test User',
      email: 'new@example.com',
      password: 'password123',
    },
  });
  assert.equal(registered.response.status, 201);
  assert.equal(registered.body.user.id, ownerId.toString());
  assert.equal('password' in registered.body.user, false);
  assert.equal(typeof registered.body.token, 'string');

  const login = await request('/auth/login', {
    method: 'POST',
    body: { email: owner.email, password: 'correct-horse-battery' },
  });
  assert.equal(login.response.status, 200);
  assert.equal(login.body.user.email, owner.email);

  const currentUser = await request('/auth/me');
  assert.equal(currentUser.response.status, 200);
  assert.equal(currentUser.body.user.id, ownerId.toString());

  const profile = await request('/profile', {
    method: 'PATCH',
    body: { name: 'Updated User', currency: 'USD' },
  });
  assert.equal(profile.response.status, 200);
  assert.equal(profile.body.user.name, 'Updated User');
  assert.equal(profile.body.user.currency, 'USD');
});

test('all six resource endpoints list, create, update, and delete records', async () => {
  for (const [resource, Model] of Object.entries(resourceModels)) {
    const listed = await request(`/${resource}`);
    assert.equal(listed.response.status, 200, `${resource} GET`);
    assert.equal(listed.body.data.length, 1);
    assert.equal(listed.body.data[0]._id, listed.body.data[0].id);

    const created = await request(`/${resource}`, {
      method: 'POST',
      body: { ...samples[resource], user: 'not-the-owner' },
    });
    assert.equal(created.response.status, 201, `${resource} POST`);
    assert.equal(created.body.data.user, ownerId.toString());
    assert.notEqual(created.body.data._id, 'not-the-owner');

    const updated = await request(`/${resource}/${new mongoose.Types.ObjectId()}`, {
      method: 'PATCH',
      body: samples[resource],
    });
    assert.equal(updated.response.status, 200, `${resource} PATCH`);

    const deleted = await request(`/${resource}/${new mongoose.Types.ObjectId()}`, {
      method: 'DELETE',
    });
    assert.equal(deleted.response.status, 200, `${resource} DELETE`);
    assert.equal(deleted.body.message, 'Deleted');
    assert.ok(Model.schema.path('user'));
  }
});

test('resource creation reports when MongoDB is disconnected', async () => {
  mongoose.connection.readyState = 0;
  try {
    const result = await request('/transactions', {
      method: 'POST',
      body: samples.transactions,
    });
    assert.equal(result.response.status, 503);
    assert.match(result.body.message, /Database connection is unavailable/);
  } finally {
    mongoose.connection.readyState = 1;
  }
});

test('analytics aggregates only the authenticated user transactions', async () => {
  const result = await request('/analytics');
  assert.equal(result.response.status, 200);
  assert.deepEqual(result.body, {
    income: 100,
    expenses: 25,
    balance: 75,
    savingsRate: 75,
    byCategory: { Food: 25 },
    transactions: 2,
  });
});

test('private routes reject missing authentication and invalid record IDs', async () => {
  const privateResponse = await request('/transactions', { auth: false });
  assert.equal(privateResponse.response.status, 401);

  const invalidId = await request('/transactions/not-an-object-id', {
    method: 'PATCH',
    body: { title: 'Updated' },
  });
  assert.equal(invalidId.response.status, 400);
});

test('invalid resource input is rejected with a client error', async () => {
  const invalidTransaction = await request('/transactions', {
    method: 'POST',
    body: {
      title: 'Invalid amount',
      amount: 0,
      type: 'expense',
      category: 'Food',
    },
  });
  assert.equal(invalidTransaction.response.status, 400);
});

test('transaction models reject non-positive amounts and missing required data', async () => {
  const invalidAmount = makeRecord(Transaction, {
    title: 'Invalid',
    amount: 0,
    type: 'expense',
    category: 'Food',
  });
  await assert.rejects(invalidAmount.validate(), /amount/);

  const missingTitle = makeRecord(Transaction, {
    amount: 5,
    type: 'expense',
    category: 'Food',
  });
  await assert.rejects(missingTitle.validate(), /title/);
});
