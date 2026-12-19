import { createApp } from './app';
import { env } from './config/env';
import { logger } from './core/logger';

process.on('unhandledRejection', (err) =>
  logger.error({ err }, 'unhandled rejection'),
);

createApp().listen(env.PORT, () =>
  logger.info('API listening on http://localhost:' + env.PORT),
);