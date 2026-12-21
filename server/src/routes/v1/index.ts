import { Router } from 'express';
import { uploadRateLimiter } from '../../middleware/rateLimit';
import { appRouter } from './app.routes';
import { authRouter } from './auth.routes';
import { healthRouter } from './health.routes';
import { uploadsRouter } from './uploads.routes';

export const v1Router = Router();

v1Router.use('/health', healthRouter);
v1Router.use('/auth', authRouter);
v1Router.use('/uploads', uploadRateLimiter, uploadsRouter);
v1Router.use(appRouter);
