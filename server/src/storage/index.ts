import { env } from '../config/env';
import {
  deleteCloudinaryObject,
  readCloudinaryObject,
  writeCloudinaryObject,
  cloudinaryReadUrl,
} from './cloudinary';
import {
  deleteObject as deleteLocalObject,
  presignRead as presignLocalRead,
  presignUpload as presignLocalUpload,
  readObject as readLocalObject,
  writeObject as writeLocalObject,
  type SignedUpload,
} from './localStorage';

export type { SignedUpload };

export function presignUpload(userId: string, extension = 'jpg'): SignedUpload {
  return presignLocalUpload(userId, extension);
}

export function presignRead(imageKey: string): string {
  if (env.STORAGE_PROVIDER === 'cloudinary') {
    return cloudinaryReadUrl(imageKey);
  }
  return presignLocalRead(imageKey);
}

export async function writeObject(imageKey: string, bytes: Buffer): Promise<void> {
  if (env.STORAGE_PROVIDER === 'cloudinary') {
    await writeCloudinaryObject(imageKey, bytes);
    return;
  }
  await writeLocalObject(imageKey, bytes);
}

export async function readObject(imageKey: string): Promise<Buffer> {
  if (env.STORAGE_PROVIDER === 'cloudinary') {
    return readCloudinaryObject(imageKey);
  }
  return readLocalObject(imageKey);
}

export async function deleteObject(imageKey: string): Promise<void> {
  if (env.STORAGE_PROVIDER === 'cloudinary') {
    await deleteCloudinaryObject(imageKey);
    return;
  }
  await deleteLocalObject(imageKey);
}
