import { Router } from 'express';
import mongoose from 'mongoose';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    data: {
      status: 'ok',
      service: 'glowlog-api',
      db: dbState,
      disclaimer: 'Wellness tool, not medical advice',
    },
  });
});
