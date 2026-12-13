import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  return res.json({
    status: connected ? 'ok' : 'degraded',
    storage: 'mongodb',
    database: connected ? 'connected' : 'disconnected',
  });
});

export default router;
