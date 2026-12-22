import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../utils/AppError';

type RequestTarget = 'body' | 'query' | 'params';

export function validate(schema: ZodType, target: RequestTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req[target]);
    if (!parsed.success) {
      const flat = parsed.error.flatten();
      const fieldMessages = Object.values(flat.fieldErrors).flatMap((value) =>
        Array.isArray(value) ? value : [],
      );
      const firstField = fieldMessages.find((item): item is string => typeof item === 'string');
      const message = firstField || flat.formErrors[0] || 'Request validation failed';
      next(new AppError(message, 400, 'VALIDATION_ERROR', flat));
      return;
    }
    req[target] = parsed.data as never;
    next();
  };
}
