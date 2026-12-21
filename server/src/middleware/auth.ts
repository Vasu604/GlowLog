import type { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import { User } from '../models/User';
import { verifyAccessToken } from '../services/token.service';
import { AppError } from '../utils/AppError';

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.header('authorization');
    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }
    const token = header.slice('Bearer '.length).trim();
    const payload = verifyAccessToken(token);
    if (!Types.ObjectId.isValid(payload.sub)) {
      throw new AppError('Invalid access token', 401, 'UNAUTHORIZED');
    }
    const user = await User.findById(payload.sub).select('_id');
    if (!user) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }
    req.userId = user._id;
    next();
  } catch (error) {
    next(error);
  }
}
