import { Router } from 'express';
import auth from '../middleware/auth.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { updateProfile } from '../controllers/profileController.js';

const router = Router();

router.patch('/', auth, asyncHandler(updateProfile));

export default router;
