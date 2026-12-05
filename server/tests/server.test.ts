// @vitest-environment node
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it } from 'vitest';
import { createRequestHandler } from '../app.ts';
import { createAuthBoundary } from '../auth/authBoundary.ts';
import { loadServerEnv } from '../config/env.ts';
import { NotImplementedError, UnauthorizedError } from '../lib/errors.ts';
import { readJsonBody } from '../lib/http.ts';
import { redactSensitiveFields } from '../lib/logger.ts';
import { assertPlainObject, requireNonEmptyString } from '../lib/validation.ts';

describe('server environment validation', () => {
  it('loads safe defaults when optional vars are omitted', () => {
    const env = loadServerEnv({});
    expect(env.nodeEnv).toBe('development');
    expect(env.port).toBe(3001);
    expect(env.corsOrigins).toEqual(['http://localhost:5173']);
    expect(env.requestBodyLimitBytes).toBe(65_536);
  });

  it('rejects invalid PORT, wildcard CORS, invalid NODE_ENV, and invalid SUPABASE_URL', () => {
    expect(() => loadServerEnv({ PORT: 'not-a-port' })).toThrow(/Invalid PORT/);
    expect(() => loadServerEnv({ CORS_ORIGIN: '*' })).toThrow(/Wildcard/);
    expect(() => loadServerEnv({ NODE_ENV: 'staging' })).toThrow(/Invalid NODE_ENV/);
    expect(() => loadServerEnv({ SUPABASE_URL: 'not-a-url' })).toThrow(/Invalid SUPABASE_URL/);
    expect(() => loadServerEnv({ REQUEST_BODY_LIMIT_BYTES: '-1' })).toThrow(
      /Invalid REQUEST_BODY_LIMIT_BYTES/,
    );
  });
});

describe('request validation, body limits, and log redaction', () => {
  it('parses valid JSON bodies and rejects malformed or oversized payloads', async () => {
    const validStream = Readable.from(['{"topic":"algorithms"}']) as unknown as IncomingMessage;
    await expect(readJsonBody(validStream, 1024)).resolves.toEqual({ topic: 'algorithms' });

    const invalidStream = Readable.from(['{bad json']) as unknown as IncomingMessage;
    await expect(readJsonBody(invalidStream, 1024)).rejects.toThrow(/valid JSON/);

    const largeStream = Readable.from(['x'.repeat(200)]) as unknown as IncomingMessage;
    await expect(readJsonBody(largeStream, 64)).rejects.toThrow(/exceeds 64 bytes/);
  });

  it('validates plain objects and required strings', () => {
    expect(() => assertPlainObject([])).toThrow(/JSON object/);
    const obj = assertPlainObject({ title: '  Calculus  ' });
    expect(requireNonEmptyString(obj, 'title')).toBe('Calculus');
    expect(() => requireNonEmptyString({ title: '   ' }, 'title')).toThrow(/non-empty string/);
  });

  it('redacts sensitive fields in logger metadata', () => {
    const redacted = redactSensitiveFields({
      requestId: 'req-1',
      authorization: 'Bearer secret-token',
      nested: { apiKey: 'sk-123', safe: 'ok' },
    }) as Record<string, unknown>;

    expect(redacted.requestId).toBe('req-1');
    expect(redacted.authorization).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).apiKey).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).safe).toBe('ok');
  });
});

describe('authentication boundary', () => {
  it('rejects missing tokens and never trusts client-supplied user IDs', async () => {
    const auth = createAuthBoundary(loadServerEnv({}));
    const reqWithoutAuth = {
      headers: { 'x-user-id': 'spoofed-user' },
    } as unknown as IncomingMessage;

    await expect(auth.verifyRequest(reqWithoutAuth)).rejects.toBeInstanceOf(UnauthorizedError);

    const reqWithBearer = {
      headers: { authorization: 'Bearer some-jwt' },
    } as unknown as IncomingMessage;

    await expect(auth.verifyRequest(reqWithBearer)).rejects.toBeInstanceOf(NotImplementedError);
  });
});

describe('HTTP server endpoints, CORS, security headers, and errors', () => {
  async function invokeEndpoint(options: {
    method?: string;
    url: string;
    headers?: Record<string, string>;
  }) {
    const env = loadServerEnv({ NODE_ENV: 'test', PORT: '0' });
    const handler = createRequestHandler({ env });

    const req = {
      method: options.method ?? 'GET',
      url: options.url,
      headers: options.headers ?? {},
    } as unknown as IncomingMessage;

    const responseHeaders = new Map<string, string>();
    let responseBody = '';

    const res = {
      statusCode: 200,
      setHeader(name: string, value: string | string[]) {
        responseHeaders.set(name.toLowerCase(), Array.isArray(value) ? value.join(', ') : value);
      },
      end(chunk?: string | Buffer) {
        if (chunk) {
          responseBody += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
        }
      },
    } as unknown as ServerResponse;

    await handler(req, res);

    return {
      status: res.statusCode,
      headers: responseHeaders,
      json: () => JSON.parse(responseBody) as unknown,
    };
  }

  it('responds to GET /api/v1/health with security headers and honest capability status', async () => {
    const res = await invokeEndpoint({
      url: '/api/v1/health',
      headers: { origin: 'http://localhost:5173' },
    });

    expect(res.status).toBe(200);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('access-control-allow-origin')).toBe('http://localhost:5173');
    expect(res.headers.get('x-request-id')).toBeTruthy();

    const body = res.json() as {
      ok: boolean;
      data: {
        status: string;
        service: string;
        version: string;
        capabilities: { database: string; auth: string; aiGateway: string };
      };
    };

    expect(body.ok).toBe(true);
    expect(body.data.status).toBe('ok');
    expect(body.data.service).toBe('mindora-api');
    expect(body.data.version).toBe('v1');
    expect(body.data.capabilities).toEqual({
      database: 'not_configured',
      auth: 'not_configured',
      aiGateway: 'not_configured',
    });
  });

  it('handles OPTIONS preflight and blocks disallowed CORS origins', async () => {
    const preflight = await invokeEndpoint({
      method: 'OPTIONS',
      url: '/api/v1/health',
      headers: { origin: 'http://localhost:5173' },
    });
    expect(preflight.status).toBe(204);

    const blocked = await invokeEndpoint({
      url: '/api/v1/health',
      headers: { origin: 'https://untrusted.example.com' },
    });
    expect(blocked.status).toBe(403);
    const blockedBody = blocked.json() as { ok: boolean; error: { code: string } };
    expect(blockedBody.ok).toBe(false);
    expect(blockedBody.error.code).toBe('FORBIDDEN');
  });

  it('returns consistent 404 JSON envelope for unknown routes', async () => {
    const res = await invokeEndpoint({ url: '/api/v1/does-not-exist' });

    expect(res.status).toBe(404);
    const body = res.json() as {
      ok: boolean;
      error: { code: string; message: string; requestId: string };
    };
    expect(body.ok).toBe(false);
    expect(body.error.code).toBe('NOT_FOUND');
    expect(body.error.requestId).toBeTruthy();
  });
});
