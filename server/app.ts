import { randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { createAuthBoundary, type AuthBoundary } from './auth/authBoundary.ts';
import { loadServerEnv, type ServerEnv } from './config/env.ts';
import { createDatabaseBoundary, type DatabaseBoundary } from './db/client.ts';
import { ForbiddenError, NotFoundError } from './lib/errors.ts';
import { sendError, sendJson } from './lib/http.ts';
import { createLogger, type Logger } from './lib/logger.ts';
import { applyCorsHeaders, applySecurityHeaders } from './middleware/security.ts';
import { buildHealthResponse } from './routes/v1/health.ts';

export interface ServerDependencies {
  env?: ServerEnv;
  logger?: Logger;
  db?: DatabaseBoundary;
  auth?: AuthBoundary;
}

export function createRequestHandler(deps: ServerDependencies = {}) {
  const env = deps.env ?? loadServerEnv();
  const logger = deps.logger ?? createLogger(env.nodeEnv === 'test');
  const db = deps.db ?? createDatabaseBoundary(env);
  const auth = deps.auth ?? createAuthBoundary(env);

  return async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const requestId = randomUUID();
    res.setHeader('X-Request-Id', requestId);

    try {
      applySecurityHeaders(res);
      const { isPreflight, originAllowed } = applyCorsHeaders(req, res, env);

      if (!originAllowed) {
        throw new ForbiddenError('Origin is not allowed by CORS policy.');
      }

      if (isPreflight) {
        res.statusCode = 204;
        res.end();
        return;
      }

      const method = req.method ?? 'GET';
      const url = new URL(req.url ?? '/', 'http://localhost');
      const pathname = url.pathname;

      if (method === 'GET' && pathname === '/api/v1/health') {
        const health = buildHealthResponse(env, db.status, auth.status);
        sendJson(res, 200, health, requestId);
        logger.info('request_completed', { requestId, method, pathname, statusCode: 200 });
        return;
      }

      throw new NotFoundError(`Route ${method} ${pathname} not found.`);
    } catch (error) {
      sendError(res, error, requestId);
      logger.warn('request_failed', {
        requestId,
        method: req.method ?? 'UNKNOWN',
        url: req.url ?? '/',
        statusCode: res.statusCode,
      });
    }
  };
}

export function createAppServer(deps: ServerDependencies = {}): Server {
  const handler = createRequestHandler(deps);
  return createServer((req, res) => {
    void handler(req, res);
  });
}
