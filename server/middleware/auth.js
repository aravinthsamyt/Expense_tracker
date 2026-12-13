import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from './asyncHandler.js';

export default asyncHandler(async (req, _res, next) => {
  const authorization = req.headers.authorization || '';
  const token = authorization.replace(/^Bearer\s+/i, '');

  if (!token) {
    throw new ApiError(401, 'Sign in to continue');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, 'Session expired. Please sign in again.');
  }

  if (!mongoose.isObjectIdOrHexString(payload.id)) {
    throw new ApiError(401, 'Session expired. Please sign in again.');
  }

  const user = await User.findById(payload.id);
  if (!user) {
    throw new ApiError(401, 'Account no longer exists');
  }

  req.user = user;
  next();
});
