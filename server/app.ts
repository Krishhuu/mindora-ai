import { randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import {
  createGeneralGeminiProvider,
  createVercelGeneralTutorHandler,
  type GeneralAiProvider,
} from '../api/v1/tutor/chat.ts';
import { createGeminiTutorProvider, type AiTutorProvider } from './ai/geminiProvider.ts';
import { createAuthBoundary, type AuthBoundary } from './auth/authBoundary.ts';
import { loadServerEnv, type ServerEnv } from './config/env.ts';
import { createDatabaseBoundary, type DatabaseBoundary } from './db/client.ts';
import { ForbiddenError, NotFoundError } from './lib/errors.ts';
import { readJsonBody, sendError, sendJson } from './lib/http.ts';
import { createLogger, type Logger } from './lib/logger.ts';
import { applyCorsHeaders, applySecurityHeaders } from './middleware/security.ts';
import { buildHealthResponse } from './routes/v1/health.ts';
import {
  createSlidingWindowRateLimiter,
  validateBinarySearchTutorRequest,
  type RateLimiter,
} from './routes/v1/tutor.ts';

export interface ServerDependencies {
  env?: ServerEnv;
  logger?: Logger;
  db?: DatabaseBoundary;
  auth?: AuthBoundary;
  aiProvider?: AiTutorProvider;
  generalAiProvider?: GeneralAiProvider;
  rateLimiter?: RateLimiter;
}

export function createRequestHandler(deps: ServerDependencies = {}) {
  const env = deps.env ?? loadServerEnv();
  const logger = deps.logger ?? createLogger(env.nodeEnv === 'test');
  const db = deps.db ?? createDatabaseBoundary(env);
  const auth = deps.auth ?? createAuthBoundary(env);
  const aiProvider = deps.aiProvider ?? createGeminiTutorProvider(env, undefined, logger);
  const generalAiProvider =
    deps.generalAiProvider ?? createGeneralGeminiProvider(env, undefined, logger);
  const rateLimiter = deps.rateLimiter ?? createSlidingWindowRateLimiter();
  const handleGeneralTutorChat = createVercelGeneralTutorHandler({
    env,
    logger,
    aiProvider: generalAiProvider,
    rateLimiter,
  });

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

      if (method === 'POST' && pathname === '/api/v1/tutor/chat') {
        await handleGeneralTutorChat(req, res);
        return;
      }

      if (method === 'POST' && pathname === '/api/v1/tutor/binary-search') {
        const clientKey = req.socket?.remoteAddress ?? 'local';
        rateLimiter.check(clientKey);
        const rawBody = await readJsonBody(req, env.requestBodyLimitBytes);
        const tutorRequest = validateBinarySearchTutorRequest(rawBody);
        const result = await aiProvider.generateBinarySearchReply(tutorRequest);
        sendJson(res, 200, result, requestId);
        logger.info('tutor_reply_completed', {
          requestId,
          method,
          pathname,
          provider: result.provider,
          model: result.model,
          statusCode: 200,
        });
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
