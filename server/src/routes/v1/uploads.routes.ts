import { Router, raw } from 'express';
import sharp from 'sharp';
import { verifySignedToken } from '../../storage/localStorage';
import { writeObject, readObject } from '../../storage';
import { asyncHandler } from '../../utils/asyncHandler';

export const uploadsRouter = Router();

uploadsRouter.put(
  '/:token',
  raw({ type: '*/*', limit: '8mb' }),
  asyncHandler(async (req, res) => {
    const token = Array.isArray(req.params.token) ? req.params.token[0] : req.params.token;
    const { imageKey } = verifySignedToken(token ?? '', 'upload');
    const input = Buffer.isBuffer(req.body) ? req.body : Buffer.from([]);
    const processed = await sharp(input)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer();
    await writeObject(imageKey, processed);
    const thumbKey = imageKey.replace(/(\.[a-z]+)$/i, '-thumb.jpg');
    const thumb = await sharp(processed).resize({ width: 320 }).jpeg({ quality: 70 }).toBuffer();
    await writeObject(thumbKey, thumb);
    res.status(201).json({ data: { imageKey, thumbnailKey: thumbKey } });
  }),
);

uploadsRouter.get(
  '/:token',
  asyncHandler(async (req, res) => {
    const token = Array.isArray(req.params.token) ? req.params.token[0] : req.params.token;
    const { imageKey } = verifySignedToken(token ?? '', 'read');
    const bytes = await readObject(imageKey);
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=60');
    res.status(200).send(bytes);
  }),
);
