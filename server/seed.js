import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectMongo } from './config/database.js';
import Transaction from './models/Transaction.js';
import User from './models/User.js';

async function seed() {
  const { SEED_NAME, SEED_EMAIL, SEED_PASSWORD } = process.env;
  if (!SEED_NAME || !SEED_EMAIL || !SEED_PASSWORD || SEED_PASSWORD.length < 8) {
    throw new Error(
      'Set SEED_NAME, SEED_EMAIL, and a SEED_PASSWORD of at least 8 characters in server/.env.',
    );
  }

  await connectMongo();

  const email = SEED_EMAIL.trim().toLowerCase();
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: SEED_NAME.trim(),
      email,
      password: await bcrypt.hash(SEED_PASSWORD, 12),
    });
  }

  if ((await Transaction.countDocuments({ user: user._id })) === 0) {
    const now = new Date();
    const dateForDay = (day) =>
      new Date(now.getFullYear(), now.getMonth(), day, 12);
    const examples = [
      ['Monthly salary', 85000, 'income', 'Salary', 1, 'Bank transfer'],
      ['Apartment rent', 22000, 'expense', 'Rent', 2, 'Bank transfer'],
      ['Weekly groceries', 3850, 'expense', 'Food', 5, 'UPI'],
      ['Freelance project', 12500, 'income', 'Freelancing', 8, 'Bank transfer'],
      ['Metro card top-up', 1200, 'expense', 'Transportation', 9, 'UPI'],
      ['Dinner with friends', 2450, 'expense', 'Food', 10, 'Credit card'],
    ];

    await Transaction.insertMany(
      examples.map(([title, amount, type, category, day, paymentMethod]) => ({
        title,
        amount,
        type,
        category,
        date: dateForDay(day),
        paymentMethod,
        user: user._id,
      })),
    );
  }

  console.log(`Sample transactions are ready for ${email}.`);
}

seed()
  .catch((error) => {
    console.error('MongoDB seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
