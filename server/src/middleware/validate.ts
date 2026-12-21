import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../utils/AppError';

type RequestTarget = 'body' | 'query' | 'params';

export function validate(schema: ZodType, target: RequestTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req[target]);
    if (!parsed.success) {
      next(
        new AppError('Request validation failed', 400, 'VALIDATION_ERROR', parsed.error.flatten()),
      );
      return;
    }
    req[target] = parsed.data as never;
    next();
  };
}
