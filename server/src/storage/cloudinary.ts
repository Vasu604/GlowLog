import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

function configured(): boolean {
  return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
}

function ensureConfig(): void {
  if (!configured()) {
    throw new AppError(
      'Cloudinary is enabled but CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET is missing',
      500,
      'INTERNAL_ERROR',
    );
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function publicIdFor(imageKey: string): string {
  const withoutExt = imageKey.replace(/\.[^.]+$/, '');
  return `${env.CLOUDINARY_FOLDER}/${withoutExt}`.replace(/\/+/g, '/');
}

export async function writeCloudinaryObject(imageKey: string, bytes: Buffer): Promise<void> {
  ensureConfig();
  await new Promise<void>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: publicIdFor(imageKey),
        resource_type: 'image',
        type: 'private',
        overwrite: true,
        invalidate: true,
        format: 'jpg',
      },
      (error) => {
        if (error) {
          reject(new AppError(error.message, 502, 'INTERNAL_ERROR'));
          return;
        }
        resolve();
      },
    );
    stream.end(bytes);
  });
}

export function cloudinaryReadUrl(imageKey: string): string {
  ensureConfig();
  const expiresAt = Math.floor(Date.now() / 1000) + env.SIGNED_URL_TTL_SECONDS;
  return cloudinary.url(publicIdFor(imageKey), {
    resource_type: 'image',
    type: 'private',
    sign_url: true,
    secure: true,
    format: 'jpg',
    expires_at: expiresAt,
  });
}

export async function readCloudinaryObject(imageKey: string): Promise<Buffer> {
  const url = cloudinaryReadUrl(imageKey);
  const response = await fetch(url);
  if (!response.ok) {
    throw new AppError('Image not found', 404, 'NOT_FOUND');
  }
  return Buffer.from(await response.arrayBuffer());
}

export async function deleteCloudinaryObject(imageKey: string): Promise<void> {
  ensureConfig();
  await cloudinary.uploader.destroy(publicIdFor(imageKey), { resource_type: 'image', type: 'private', invalidate: true });
}
