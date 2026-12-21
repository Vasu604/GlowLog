import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { logger } from './config/logger';
import { openApiDocument } from './docs/openapi';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { globalRateLimiter } from './middleware/rateLimit';
import { requestId } from './middleware/requestId';
import { v1Router } from './routes/v1';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((item) => item.trim()),
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/v1/uploads', express.raw({ type: '*/*', limit: '8mb' }));
  app.use(requestId);
  app.use(globalRateLimiter);
  app.use((req, _res, next) => {
    logger.debug({ method: req.method, path: req.path, requestId: req.requestId }, 'request');
    next();
  });

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.get('/api/docs.json', (_req, res) => {
    res.json(openApiDocument);
  });
  app.use('/api/v1', v1Router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
