import { resolve } from 'node:path';
import { createAppServer } from './app.ts';
import { loadRootEnvFiles, loadServerEnv } from './config/env.ts';
import { createLogger } from './lib/logger.ts';

loadRootEnvFiles(resolve(import.meta.dirname, '..'));

const env = loadServerEnv();
const logger = createLogger();
const server = createAppServer({ env, logger });

server.listen(env.port, () => {
  logger.info('mindora_api_started', {
    port: env.port,
    environment: env.nodeEnv,
  });
});
