import ApiError from '../utils/ApiError.js';
import publicUser from '../services/publicUser.js';

export async function updateProfile(req, res) {
  const updates = req.body || {};

  if (updates.name !== undefined) {
    if (typeof updates.name !== 'string' || !updates.name.trim()) {
      throw new ApiError(400, 'Name must not be empty');
    }
    req.user.name = updates.name.trim();
  }

  for (const field of ['currency', 'dateFormat']) {
    if (updates[field] !== undefined) {
      if (typeof updates[field] !== 'string' || !updates[field].trim()) {
        throw new ApiError(400, `${field} must not be empty`);
      }
      req.user[field] = updates[field].trim();
    }
  }

  await req.user.save();
  return res.json({ user: publicUser(req.user) });
}
