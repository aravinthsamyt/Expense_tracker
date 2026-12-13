import { Router } from 'express';
import auth from '../middleware/auth.js';
import asyncHandler from '../middleware/asyncHandler.js';
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from '../controllers/resourceController.js';

const router = Router();

router
  .route('/:resource')
  .get(auth, asyncHandler(listRecords))
  .post(auth, asyncHandler(createRecord));

router
  .route('/:resource/:id')
  .patch(auth, asyncHandler(updateRecord))
  .delete(auth, asyncHandler(deleteRecord));

export default router;
