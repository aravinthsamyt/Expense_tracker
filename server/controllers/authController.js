import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import publicUser from '../services/publicUser.js';

function createToken(user) {
  return jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

export async function register(req, res) {
  const { name, email, password } = req.body || {};
  const normalizedEmail =
    typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    !/^\S+@\S+\.\S+$/.test(normalizedEmail) ||
    typeof password !== 'string' ||
    password.length < 8
  ) {
    throw new ApiError(
      400,
      'Enter a name, valid email, and password with at least 8 characters',
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
  });

  return res.status(201).json({ token: createToken(user), user: publicUser(user) });
}

export async function login(req, res) {
  const email =
    typeof req.body?.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : '';
  const password =
    typeof req.body?.password === 'string' ? req.body.password : '';

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, 'Email or password is incorrect');
  }

  return res.json({ token: createToken(user), user: publicUser(user) });
}

export function currentUser(req, res) {
  return res.json({ user: publicUser(req.user) });
}
