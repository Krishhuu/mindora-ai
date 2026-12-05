// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it, vi } from 'vitest';
import {
  createGeminiTutorProvider,
  validateStructuredTutorAssessment,
} from '../ai/geminiProvider.ts';
import { createRequestHandler } from '../app.ts';
import { loadRootEnvFiles, loadServerEnv } from '../config/env.ts';
import { createSlidingWindowRateLimiter } from '../routes/v1/tutor.ts';

async function invokeTutorEndpoint(options: {
  body: string;
  env?: ReturnType<typeof loadServerEnv>;
  aiProvider?: ReturnType<typeof createGeminiTutorProvider>;
  rateLimiter?: ReturnType<typeof createSlidingWindowRateLimiter>;
}) {
  const env = options.env ?? loadServerEnv({ NODE_ENV: 'test', PORT: '0' });
  const handler = createRequestHandler({
    env,
    ...(options.aiProvider ? { aiProvider: options.aiProvider } : {}),
    ...(options.rateLimiter ? { rateLimiter: options.rateLimiter } : {}),
  });

  const stream = Readable.from([options.body]) as unknown as IncomingMessage & {
    method?: string;
    url?: string;
    headers?: Record<string, string>;
  };
  stream.method = 'POST';
  stream.url = '/api/v1/tutor/binary-search';
  stream.headers = {
    origin: 'http://localhost:5173',
    'content-type': 'application/json',
  };
  Object.defineProperty(stream, 'socket', {
    value: { remoteAddress: '127.0.0.1' },
  });

  let responseBody = '';
  const res = {
    statusCode: 200,
    setHeader: vi.fn(),
    end(chunk?: string | Buffer) {
      if (chunk) {
        responseBody += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      }
    },
  } as unknown as ServerResponse;

  await handler(stream, res);

  return {
    status: res.statusCode,
    json: JSON.parse(responseBody) as {
      ok: boolean;
      data?: {
        assessment: {
          verdict: string;
          feedback: string;
          evidence: string;
          hint?: string;
        };
        model: string;
        provider: string;
      };
      error?: { code: string; message: string };
    },
  };
}

describe('Gemini Binary Search Tutor API', () => {
  it('returns 503 AI_NOT_CONFIGURED when GEMINI_API_KEY is missing', async () => {
    const res = await invokeTutorEndpoint({
      body: JSON.stringify({ message: 'Why is mid = 4?' }),
    });

    expect(res.status).toBe(503);
    expect(res.json.ok).toBe(false);
    expect(res.json.error?.code).toBe('AI_NOT_CONFIGURED');
  });

  it('returns 400 VALIDATION_ERROR for empty message or invalid payload', async () => {
    const env = loadServerEnv({ NODE_ENV: 'test', GEMINI_API_KEY: 'test-key-placeholder' });

    const emptyMsg = await invokeTutorEndpoint({
      env,
      body: JSON.stringify({ message: '   ' }),
    });
    expect(emptyMsg.status).toBe(400);
    expect(emptyMsg.json.error?.code).toBe('VALIDATION_ERROR');

    const invalidHistory = await invokeTutorEndpoint({
      env,
      body: JSON.stringify({
        message: 'Help me',
        history: [{ role: 'unknown', content: 'hi' }],
      }),
    });
    expect(invalidHistory.status).toBe(400);
    expect(invalidHistory.json.error?.code).toBe('VALIDATION_ERROR');

    const invalidContext = await invokeTutorEndpoint({
      env,
      body: JSON.stringify({
        message: 'Help me',
        context: { array: [], target: 31 },
      }),
    });
    expect(invalidContext.status).toBe(400);
    expect(invalidContext.json.error?.code).toBe('VALIDATION_ERROR');
  });

  it('validates structured AI assessment JSON and rejects malformed responses', () => {
    expect(() => validateStructuredTutorAssessment('not json')).toThrow(
      /invalid assessment format/i,
    );
    expect(() =>
      validateStructuredTutorAssessment(
        JSON.stringify({ verdict: 'hacked', feedback: 'x', evidence: 'y' }),
      ),
    ).toThrow(/unrecognised assessment verdict/i);
  });

  it('forwards conversation history and step context and returns structured assessment on success', async () => {
    const env = loadServerEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'test-key-placeholder',
      GEMINI_MODEL: 'gemini-3.5-flash-lite',
    });

    const generateContent = vi.fn().mockResolvedValue({
      text: JSON.stringify({
        verdict: 'correct',
        feedback: 'Well done! You traced low=0, high=8, mids 4, 6, 5 and found 31 at index 5.',
        evidence: 'Learner accurately stated the mid sequence 4, 6, 5 and final index 5.',
      }),
    });

    const aiProvider = createGeminiTutorProvider(env, () => ({
      models: { generateContent },
    }));

    const res = await invokeTutorEndpoint({
      env,
      aiProvider,
      body: JSON.stringify({
        message: 'low=0, high=8, mid 4 (23), then 6 (38), then 5 (31). Index 5.',
        history: [
          { role: 'student', content: 'What is mid?' },
          { role: 'tutor', content: 'mid is the middle index of [low, high].' },
        ],
        context: {
          array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
          target: 31,
          stepNumber: 1,
          low: 0,
          high: 8,
          mid: 4,
          midValue: 23,
          isComplete: false,
          turnNumber: 1,
          hintsUsed: 0,
          clarificationsUsed: 0,
        },
      }),
    });

    expect(res.status).toBe(200);
    expect(res.json.ok).toBe(true);
    expect(res.json.data).toEqual({
      assessment: {
        verdict: 'correct',
        feedback: 'Well done! You traced low=0, high=8, mids 4, 6, 5 and found 31 at index 5.',
        evidence: 'Learner accurately stated the mid sequence 4, 6, 5 and final index 5.',
      },
      model: 'gemini-3.5-flash-lite',
      provider: 'gemini',
    });

    expect(generateContent).toHaveBeenCalledTimes(1);
    const callArg = generateContent.mock.calls[0]![0] as {
      model: string;
      contents: Array<{ role: string; parts: Array<{ text: string }> }>;
    };
    expect(callArg.model).toBe('gemini-3.5-flash-lite');
    expect(callArg.contents).toHaveLength(3);
    expect(callArg.contents[0]!.role).toBe('user');
    expect(callArg.contents[1]!.role).toBe('model');
    expect(callArg.contents[2]!.parts[0]!.text).toContain('Target: 31');
  });

  it('returns safe 502 AI_PROVIDER_ERROR and logs sanitized provider metadata when Gemini fails', async () => {
    const env = loadServerEnv({ NODE_ENV: 'test', GEMINI_API_KEY: 'test-key-placeholder' });
    const logger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };
    const aiProvider = createGeminiTutorProvider(
      env,
      () => ({
        models: {
          generateContent: vi
            .fn()
            .mockRejectedValue(new Error('Upstream 500 with sensitive details')),
        },
      }),
      logger,
    );

    const res = await invokeTutorEndpoint({
      env,
      aiProvider,
      body: JSON.stringify({ message: 'Explain mid' }),
    });

    expect(res.status).toBe(502);
    expect(res.json.ok).toBe(false);
    expect(res.json.error?.code).toBe('AI_PROVIDER_ERROR');
    expect(res.json.error?.message).not.toContain('sensitive details');
    expect(logger.warn).toHaveBeenCalledWith(
      'ai_provider_failed',
      expect.objectContaining({
        provider: 'gemini',
        model: 'gemini-3.5-flash-lite',
        errorName: 'Error',
      }),
    );
  });

  it('returns 504 AI_TIMEOUT when Gemini exceeds timeout', async () => {
    const env = loadServerEnv({
      NODE_ENV: 'test',
      GEMINI_API_KEY: 'test-key-placeholder',
      AI_REQUEST_TIMEOUT_MS: '1000',
    });

    const aiProvider = createGeminiTutorProvider(env, () => ({
      models: {
        generateContent: vi
          .fn()
          .mockRejectedValue(
            Object.assign(new Error('The operation was aborted'), { name: 'AbortError' }),
          ),
      },
    }));

    const res = await invokeTutorEndpoint({
      env,
      aiProvider,
      body: JSON.stringify({ message: 'Explain mid' }),
    });

    expect(res.status).toBe(504);
    expect(res.json.ok).toBe(false);
    expect(res.json.error?.code).toBe('AI_TIMEOUT');
  });

  it('enforces rate limits with 429 RATE_LIMITED', async () => {
    const env = loadServerEnv({ NODE_ENV: 'test', GEMINI_API_KEY: 'test-key-placeholder' });
    const aiProvider = createGeminiTutorProvider(env, () => ({
      models: {
        generateContent: vi.fn().mockResolvedValue({
          text: JSON.stringify({
            verdict: 'incorrect',
            feedback: 'Try again.',
            evidence: 'Missed mid.',
          }),
        }),
      },
    }));
    const rateLimiter = createSlidingWindowRateLimiter(1, 60_000);

    const first = await invokeTutorEndpoint({
      env,
      aiProvider,
      rateLimiter,
      body: JSON.stringify({ message: 'First question' }),
    });
    expect(first.status).toBe(200);

    const second = await invokeTutorEndpoint({
      env,
      aiProvider,
      rateLimiter,
      body: JSON.stringify({ message: 'Second question' }),
    });
    expect(second.status).toBe(429);
    expect(second.json.error?.code).toBe('RATE_LIMITED');
  });

  it('loads GEMINI_API_KEY from root .env files via loadRootEnvFiles', () => {
    const tempDir = mkdtempSync(join(tmpdir(), 'mindora-env-test-'));
    const previousKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    try {
      writeFileSync(join(tempDir, '.env'), 'GEMINI_API_KEY="placeholder-from-dotenv"\n');
      loadRootEnvFiles(tempDir);
      const env = loadServerEnv();
      expect(env.geminiApiKey).toBe('placeholder-from-dotenv');
    } finally {
      if (previousKey === undefined) {
        delete process.env.GEMINI_API_KEY;
      } else {
        process.env.GEMINI_API_KEY = previousKey;
      }
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
