import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import { env } from '../config/env';
import { RefreshToken } from '../models/RefreshToken';
import { AppError } from '../utils/AppError';
import { durationToMs, durationToSeconds } from '../utils/duration';
import { hashToken, verifyTokenHash } from '../utils/password';

export interface AccessTokenPayload {
  sub: string;
  type: 'access';
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

function signAccessToken(userId: string): string {
  const payload: AccessTokenPayload = { sub: userId, type: 'access' };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: durationToSeconds(env.JWT_ACCESS_EXPIRES_IN),
  });
}

function signRefreshToken(userId: string, tokenId: string): string {
  return jwt.sign({ sub: userId, jti: tokenId, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: durationToSeconds(env.JWT_REFRESH_EXPIRES_IN),
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    if (typeof decoded !== 'object' || decoded === null) {
      throw new AppError('Invalid access token', 401, 'UNAUTHORIZED');
    }
    const payload = decoded as jwt.JwtPayload;
    if (payload.type !== 'access' || typeof payload.sub !== 'string') {
      throw new AppError('Invalid access token', 401, 'UNAUTHORIZED');
    }
    return { sub: payload.sub, type: 'access' };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError('Invalid or expired access token', 401, 'UNAUTHORIZED');
  }
}

export async function issueTokenPair(userId: string, userAgent: string | null): Promise<TokenPair> {
  const tokenId = new Types.ObjectId();
  const refreshToken = signRefreshToken(userId, tokenId.toString());
  const tokenHash = await hashToken(refreshToken);

  await RefreshToken.create({
    _id: tokenId,
    userId: new Types.ObjectId(userId),
    tokenHash,
    expiresAt: new Date(Date.now() + durationToMs(env.JWT_REFRESH_EXPIRES_IN)),
    revokedAt: null,
    replacedByTokenId: null,
    userAgent,
  });

  return {
    accessToken: signAccessToken(userId),
    refreshToken,
    expiresIn: durationToSeconds(env.JWT_ACCESS_EXPIRES_IN),
  };
}

interface RefreshJwtPayload {
  sub: string;
  jti: string;
  type: 'refresh';
}

function verifyRefreshJwt(token: string): RefreshJwtPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    if (typeof decoded !== 'object' || decoded === null) {
      throw new AppError('Invalid refresh token', 401, 'UNAUTHORIZED');
    }
    const payload = decoded as jwt.JwtPayload;
    if (
      payload.type !== 'refresh' ||
      typeof payload.sub !== 'string' ||
      typeof payload.jti !== 'string'
    ) {
      throw new AppError('Invalid refresh token', 401, 'UNAUTHORIZED');
    }
    return { sub: payload.sub, jti: payload.jti, type: 'refresh' };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError('Invalid or expired refresh token', 401, 'UNAUTHORIZED');
  }
}

export async function rotateRefreshToken(
  refreshToken: string,
  userAgent: string | null,
): Promise<TokenPair> {
  const payload = verifyRefreshJwt(refreshToken);
  const stored = await RefreshToken.findById(payload.jti);

  if (!stored || stored.userId.toString() !== payload.sub) {
    throw new AppError('Invalid refresh token', 401, 'UNAUTHORIZED');
  }

  const matches = await verifyTokenHash(refreshToken, stored.tokenHash);
  if (!matches) {
    throw new AppError('Invalid refresh token', 401, 'UNAUTHORIZED');
  }

  if (stored.revokedAt || stored.expiresAt.getTime() <= Date.now()) {
    await RefreshToken.updateMany(
      { userId: stored.userId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    throw new AppError('Refresh token reuse detected', 401, 'UNAUTHORIZED');
  }

  const nextPair = await issueTokenPair(payload.sub, userAgent);
  const nextDecoded = verifyRefreshJwt(nextPair.refreshToken);

  stored.revokedAt = new Date();
  stored.replacedByTokenId = new Types.ObjectId(nextDecoded.jti);
  await stored.save();

  return nextPair;
}

export async function revokeRefreshToken(refreshToken: string): Promise<void> {
  try {
    const payload = verifyRefreshJwt(refreshToken);
    const stored = await RefreshToken.findById(payload.jti);
    if (!stored) {
      return;
    }
    const matches = await verifyTokenHash(refreshToken, stored.tokenHash);
    if (!matches) {
      return;
    }
    stored.revokedAt = stored.revokedAt ?? new Date();
    await stored.save();
  } catch {
    // Logout is idempotent: invalid tokens still succeed from the client perspective.
  }
}
