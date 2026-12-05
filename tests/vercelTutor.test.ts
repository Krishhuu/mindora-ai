// @vitest-environment node
import { readFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { transform } from 'esbuild';
import { describe, expect, it, vi } from 'vitest';
import { createVercelTutorHandler } from '../api/v1/tutor/binary-search.ts';
import { createGeminiTutorProvider } from '../server/ai/geminiProvider.ts';
import { loadServerEnv } from '../server/config/env.ts';

async function invokeVercelHandler(options: {
  method?: string;
  url?: string;
  headers?: Record<string, string>;
  body?: unknown;
  env?: ReturnType<typeof loadServerEnv>;
  aiProvider?: ReturnType<typeof createGeminiTutorProvider>;
}) {
  const env = options.env ?? loadServerEnv({ NODE_ENV: 'test', PORT: '0' });
  const handler = createVercelTutorHandler({
    env,
    ...(options.aiProvider ? { aiProvider: options.aiProvider } : {}),
  });

  const req = {
    method: options.method ?? 'POST',
    url: options.url ?? '/api/v1/tutor/binary-search',
    headers: options.headers ?? {
      origin: 'https://mindora-ai.vercel.app',
      host: 'mindora-ai.vercel.app',
      'content-type': 'application/json',
    },
    body: options.body,
    socket: { remoteAddress: '127.0.0.1' },
  } as unknown as IncomingMessage;

  const headers = new Map<string, string>();
  let responseBody = '';
  const res = {
    statusCode: 200,
    setHeader(name: string, value: string | string[]) {
      headers.set(name.toLowerCase(), Array.isArray(value) ? value.join(', ') : value);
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
    headers,
    json: responseBody
      ? (JSON.parse(responseBody) as {
          ok: boolean;
          data?: {
            assessment: { verdict: string; feedback: string; evidence: string };
            model: string;
            provider: string;
          };
          error?: { code: string; message: string };
        })
      : null,
  };
}

describe('Vercel serverless function: api/v1/tutor/binary-search', () => {
  it('handles same-origin preflight and valid Gemini tutor request', async () => {
    const preflight = await invokeVercelHandler({ method: 'OPTIONS' });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe(
      'https://mindora-ai.vercel.app',
    );

    const env = loadServerEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'test-key-placeholder',
      GEMINI_MODEL: 'gemini-3.5-flash-lite',
    });
    const aiProvider = createGeminiTutorProvider(env, () => ({
      models: {
        generateContent: vi.fn().mockResolvedValue({
          text: JSON.stringify({
            verdict: 'correct',
            feedback: 'Great trace! Found 31 at index 5.',
            evidence: 'Accurate mid sequence 4, 6, 5 and index 5.',
          }),
        }),
      },
    }));

    const res = await invokeVercelHandler({
      env,
      aiProvider,
      body: {
        message: 'low=0, high=8, mids 4, 6, 5, found at index 5',
        history: [],
      },
    });

    expect(res.status).toBe(200);
    expect(res.json?.ok).toBe(true);
    expect(res.json?.data?.assessment.verdict).toBe('correct');
    expect(res.json?.data?.model).toBe('gemini-3.5-flash-lite');
  });

  it('rejects arbitrary cross-origin requests and invalid request bodies', async () => {
    const badOrigin = await invokeVercelHandler({
      headers: {
        origin: 'https://evil.example.com',
        host: 'mindora-ai.vercel.app',
      },
      body: { message: 'Hello' },
    });
    expect(badOrigin.status).toBe(403);
    expect(badOrigin.json?.error?.code).toBe('FORBIDDEN');

    const env = loadServerEnv({ NODE_ENV: 'test', GEMINI_API_KEY: 'test-key-placeholder' });
    const invalidBody = await invokeVercelHandler({
      env,
      body: { message: '   ' },
    });
    expect(invalidBody.status).toBe(400);
    expect(invalidBody.json?.error?.code).toBe('VALIDATION_ERROR');
  });

  it('returns 503 when GEMINI_API_KEY is missing', async () => {
    const res = await invokeVercelHandler({
      body: { message: 'Explain mid = 4' },
    });

    expect(res.status).toBe(503);
    expect(res.json?.ok).toBe(false);
    expect(res.json?.error?.code).toBe('AI_NOT_CONFIGURED');
  });

  it('returns 502 on Gemini provider failure or invalid structured response', async () => {
    const env = loadServerEnv({ NODE_ENV: 'test', GEMINI_API_KEY: 'test-key-placeholder' });

    const failingProvider = createGeminiTutorProvider(env, () => ({
      models: {
        generateContent: vi.fn().mockRejectedValue(new Error('Provider error')),
      },
    }));
    const failRes = await invokeVercelHandler({
      env,
      aiProvider: failingProvider,
      body: { message: 'Explain mid' },
    });
    expect(failRes.status).toBe(502);
    expect(failRes.json?.error?.code).toBe('AI_PROVIDER_ERROR');

    const invalidJsonProvider = createGeminiTutorProvider(env, () => ({
      models: {
        generateContent: vi.fn().mockResolvedValue({ text: '{"verdict":"not_real"}' }),
      },
    }));
    const invalidRes = await invokeVercelHandler({
      env,
      aiProvider: invalidJsonProvider,
      body: { message: 'Explain mid' },
    });
    expect(invalidRes.status).toBe(502);
    expect(invalidRes.json?.error?.code).toBe('AI_INVALID_RESPONSE');
  });

  it('is self-contained with zero relative .ts imports in compiled serverless JS', async () => {
    const source = readFileSync(resolve('api/v1/tutor/binary-search.ts'), 'utf8');
    expect(source).not.toMatch(/from\s+['"]\.\.?\//);

    const compiled = await transform(source, { loader: 'ts', format: 'esm' });
    expect(compiled.code).not.toMatch(/\.ts['"]/);
    expect(compiled.code).toContain('@google/genai');
  });
});
