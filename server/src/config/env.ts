import dotenv from 'dotenv';
import path from 'node:path';
import { z } from 'zod';

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'server/.env') });
dotenv.config({ path: '/etc/secrets/.env' });

if (process.env.API_SERVER_URL) {
  process.env.APP_PUBLIC_URL = process.env.API_SERVER_URL;
}
if (process.env.RENDER_EXTERNAL_URL) {
  process.env.APP_PUBLIC_URL = process.env.RENDER_EXTERNAL_URL;
  process.env.NODE_ENV = process.env.NODE_ENV || 'production';
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  CORS_ORIGIN: z.string().default('*'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(20),
  UPLOAD_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  API_SERVER_URL: z.string().url().optional().default('https://glowlog-api.onrender.com'),
  APP_PUBLIC_URL: z.string().url().default('https://glowlog-api.onrender.com'),
  APP_ENCRYPTION_KEY: z.string().min(16).default('dev-only-encryption-key-32b!!'),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  STORAGE_DIR: z.string().default('./uploads'),
  STORAGE_PROVIDER: z.enum(['local', 's3', 'cloudinary']).default('local'),
  S3_BUCKET: z.string().optional().default(''),
  S3_REGION: z.string().optional().default('asia-south1'),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_ACCESS_KEY_ID: z.string().optional().default(''),
  S3_SECRET_ACCESS_KEY: z.string().optional().default(''),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  CLOUDINARY_FOLDER: z.string().optional().default('glowlog'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default('GlowLog <noreply@example.com>'),
  ALLOW_DEV_OTP_ECHO: z
    .enum(['true', 'false'])
    .optional()
    .default('true'),
  SEED_DEMO: z.enum(['true', 'false']).optional().default('false'),
  SEED_DEMO_PASSWORD: z.string().optional().default(''),
  SKIN_ANALYSIS_PROVIDER: z
    .enum(['rule-based', 'haut-ai', 'perfect-corp', 'google-vision'])
    .default('rule-based'),
  SIGNED_URL_TTL_SECONDS: z.coerce.number().int().positive().default(300),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment: ${details}`);
  }
  return parsed.data;
}

export const env: Env = loadEnv();
