import { createAppServer } from './app.ts';
import { loadServerEnv } from './config/env.ts';
import { createLogger } from './lib/logger.ts';

const env = loadServerEnv();
const logger = createLogger();
const server = createAppServer({ env, logger });

server.listen(env.port, () => {
  logger.info('mindora_api_started', {
    port: env.port,
    environment: env.nodeEnv,
  });
});
