import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { connectDatabase } from './db/connect';

async function main(): Promise<void> {
  await connectDatabase();
  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'GlowLog API listening');
  });
}

main().catch((error: unknown) => {
  logger.error({ err: error }, 'Failed to start GlowLog API');
  process.exit(1);
});
