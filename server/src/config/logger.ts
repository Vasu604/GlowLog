import pino from 'pino';
import { env } from './env';

export const logger = pino(
  env.NODE_ENV === 'development'
    ? {
        level: env.LOG_LEVEL,
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:standard' },
        },
      }
    : {
        level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
      },
);
