import { env } from '../config/env';
import { logger } from '../config/logger';
import { User } from '../models/User';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';
import { AppError } from '../utils/AppError';
import { hashPassword, verifyPassword } from '../utils/password';
import { issueTokenPair, revokeRefreshToken, rotateRefreshToken, type TokenPair } from './token.service';

const DEMO_EMAIL = 'demo@glowlog.app';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthResult {
  user: PublicUser;
  tokens: TokenPair;
}

function toPublicUser(user: {
  _id: { toString(): string };
  name: string;
  email: string;
  createdAt: Date;
}): PublicUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function registerUser(
  input: RegisterInput,
  userAgent: string | null,
): Promise<AuthResult> {
  const existing = await User.findOne({ email: input.email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists', 409, 'CONFLICT');
  }

  const passwordHash = await hashPassword(input.password);
  const user = await User.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
  });

  const tokens = await issueTokenPair(user._id.toString(), userAgent);
  return { user: toPublicUser(user), tokens };
}

export async function loginUser(input: LoginInput, userAgent: string | null): Promise<AuthResult> {
  const user = await User.findOne({ email: input.email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password', 401, 'UNAUTHORIZED');
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401, 'UNAUTHORIZED');
  }

  const tokens = await issueTokenPair(user._id.toString(), userAgent);
  return { user: toPublicUser(user), tokens };
}

export async function refreshSession(
  refreshToken: string,
  userAgent: string | null,
): Promise<TokenPair> {
  return rotateRefreshToken(refreshToken, userAgent);
}

export async function logoutSession(refreshToken: string): Promise<void> {
  await revokeRefreshToken(refreshToken);
}

export async function ensureDemoUser(): Promise<void> {
  if (env.SEED_DEMO !== 'true' || !env.SEED_DEMO_PASSWORD) {
    return;
  }
  const existing = await User.findOne({ email: DEMO_EMAIL });
  if (existing) {
    return;
  }
  await User.create({
    name: 'GlowLog Demo',
    email: DEMO_EMAIL,
    passwordHash: await hashPassword(env.SEED_DEMO_PASSWORD),
  });
  logger.info({ email: DEMO_EMAIL }, 'Demo account ready');
}
