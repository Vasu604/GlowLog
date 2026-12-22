import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { connectDatabase } from './db/connect';
import { ensureDemoUser } from './services/auth.service';

async function main(): Promise<void> {
  await connectDatabase();
  await ensureDemoUser();
  const app = createApp();
  app.listen(env.PORT, '0.0.0.0', () => {
    logger.info({ port: env.PORT }, 'GlowLog API listening');
  });
}

main().catch((error: unknown) => {
  logger.error({ err: error }, 'Failed to start GlowLog API');
  process.exit(1);
});
