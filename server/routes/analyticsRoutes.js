import { Router } from 'express';
import auth from '../middleware/auth.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { getAnalytics } from '../controllers/analyticsController.js';

const router = Router();

router.get('/', auth, asyncHandler(getAnalytics));

export default router;
