import { createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export interface SignedUpload {
  imageKey: string;
  uploadUrl: string;
  expiresAt: string;
}

function sign(payload: string): string {
  return createHmac('sha256', env.APP_ENCRYPTION_KEY).update(payload).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    return false;
  }
  return timingSafeEqual(left, right);
}

export function createSignedToken(imageKey: string, purpose: 'upload' | 'read', ttlSeconds: number): string {
  const expires = Date.now() + ttlSeconds * 1000;
  const payload = `${purpose}:${imageKey}:${expires}`;
  return Buffer.from(`${payload}:${sign(payload)}`).toString('base64url');
}

export function verifySignedToken(
  token: string,
  purpose: 'upload' | 'read',
): { imageKey: string } {
  let decoded: string;
  try {
    decoded = Buffer.from(token, 'base64url').toString('utf8');
  } catch {
    throw new AppError('Invalid signed URL', 401, 'UNAUTHORIZED');
  }
  const parts = decoded.split(':');
  if (parts.length !== 4) {
    throw new AppError('Invalid signed URL', 401, 'UNAUTHORIZED');
  }
  const [tokenPurpose, imageKey, expiresRaw, signature] = parts;
  if (!tokenPurpose || !imageKey || !expiresRaw || !signature) {
    throw new AppError('Invalid signed URL', 401, 'UNAUTHORIZED');
  }
  if (tokenPurpose !== purpose) {
    throw new AppError('Invalid signed URL', 401, 'UNAUTHORIZED');
  }
  const payload = `${tokenPurpose}:${imageKey}:${expiresRaw}`;
  if (!safeEqual(signature, sign(payload))) {
    throw new AppError('Invalid signed URL', 401, 'UNAUTHORIZED');
  }
  if (Number(expiresRaw) < Date.now()) {
    throw new AppError('Signed URL expired', 401, 'UNAUTHORIZED');
  }
  if (imageKey.includes('..') || imageKey.startsWith('/')) {
    throw new AppError('Invalid image key', 400, 'VALIDATION_ERROR');
  }
  return { imageKey };
}

export async function ensureStorageDir(): Promise<void> {
  await mkdir(env.STORAGE_DIR, { recursive: true });
}

export function absolutePathFor(imageKey: string): string {
  return path.join(env.STORAGE_DIR, imageKey);
}

export async function writeObject(imageKey: string, bytes: Buffer): Promise<void> {
  await ensureStorageDir();
  const full = absolutePathFor(imageKey);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, bytes);
}

export async function readObject(imageKey: string): Promise<Buffer> {
  try {
    return await readFile(absolutePathFor(imageKey));
  } catch {
    throw new AppError('Image not found', 404, 'NOT_FOUND');
  }
}

export async function deleteObject(imageKey: string): Promise<void> {
  try {
    await unlink(absolutePathFor(imageKey));
  } catch {
    // Idempotent delete.
  }
}

export function presignUpload(userId: string, extension = 'jpg'): SignedUpload {
  const imageKey = `${userId}/${Date.now()}-${Math.random().toString(16).slice(2)}.${extension}`;
  const token = createSignedToken(imageKey, 'upload', env.SIGNED_URL_TTL_SECONDS);
  return {
    imageKey,
    uploadUrl: `${env.APP_PUBLIC_URL}/api/v1/uploads/${token}`,
    expiresAt: new Date(Date.now() + env.SIGNED_URL_TTL_SECONDS * 1000).toISOString(),
  };
}

export function presignRead(imageKey: string): string {
  const token = createSignedToken(imageKey, 'read', env.SIGNED_URL_TTL_SECONDS);
  return `${env.APP_PUBLIC_URL}/api/v1/uploads/${token}`;
}
