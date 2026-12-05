// @vitest-environment node
import { readFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { transform } from 'esbuild';
import { describe, expect, it, vi } from 'vitest';
import {
  createGeneralGeminiProvider,
  createVercelGeneralTutorHandler,
  type GeneralTutorMode,
} from '../api/v1/tutor/chat.ts';

async function invokeChatEndpoint(options: {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  geminiApiKey?: string;
  aiProvider?: ReturnType<typeof createGeneralGeminiProvider>;
}) {
  const handler = createVercelGeneralTutorHandler({
    env: {
      nodeEnv: 'test',
      corsOrigins: ['http://localhost:5173'],
      requestBodyLimitBytes: 65_536,
      geminiApiKey: options.geminiApiKey,
      geminiModel: 'gemini-3.5-flash-lite',
      aiTimeoutMs: 1000,
    },
    ...(options.aiProvider ? { aiProvider: options.aiProvider } : {}),
  });

  const req = {
    method: options.method ?? 'POST',
    url: '/api/v1/tutor/chat',
    headers: options.headers ?? {
      origin: 'http://localhost:5173',
      'content-type': 'application/json',
    },
    body: options.body,
    socket: { remoteAddress: '127.0.0.1' },
  } as unknown as IncomingMessage;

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

  await handler(req, res);

  return {
    status: res.statusCode,
    json: responseBody
      ? (JSON.parse(responseBody) as {
          ok: boolean;
          data?: { reply: string; model: string; provider: string; mode: string };
          error?: { code: string; message: string };
        })
      : null,
  };
}

describe('General AI Tutor API (POST /api/v1/tutor/chat)', () => {
  it('returns 503 AI_NOT_CONFIGURED when GEMINI_API_KEY is missing', async () => {
    const res = await invokeChatEndpoint({
      body: { message: 'Explain recursion', mode: 'explain', context: { learningLevel: 'School' } },
    });

    expect(res.status).toBe(503);
    expect(res.json?.error?.code).toBe('AI_NOT_CONFIGURED');
  });

  it('rejects invalid requests (empty message, invalid mode, invalid learning level)', async () => {
    const emptyRes = await invokeChatEndpoint({
      geminiApiKey: 'test-key-placeholder',
      body: { message: '   ', mode: 'explain' },
    });
    expect(emptyRes.status).toBe(400);
    expect(emptyRes.json?.error?.code).toBe('VALIDATION_ERROR');

    const badMode = await invokeChatEndpoint({
      geminiApiKey: 'test-key-placeholder',
      body: { message: 'Hello', mode: 'invalid-mode' },
    });
    expect(badMode.status).toBe(400);

    const badLevel = await invokeChatEndpoint({
      geminiApiKey: 'test-key-placeholder',
      body: { message: 'Hello', mode: 'explain', context: { learningLevel: 'PhD' } },
    });
    expect(badLevel.status).toBe(400);
  });

  it.each<GeneralTutorMode>(['explain', 'solve', 'step-by-step', 'quiz', 'summarise'])(
    'supports "%s" teaching mode with subject, topic, level, and conversation history',
    async (mode) => {
      const generateContent = vi.fn().mockResolvedValue({
        text: `## ${mode} response\nHere is a structured explanation.`,
      });

      const env = {
        nodeEnv: 'test',
        corsOrigins: ['http://localhost:5173'],
        requestBodyLimitBytes: 65_536,
        geminiApiKey: 'test-key-placeholder',
        geminiModel: 'gemini-3.5-flash-lite',
        aiTimeoutMs: 1000,
      };
      const aiProvider = createGeneralGeminiProvider(env, () => ({
        models: { generateContent },
      }));

      const res = await invokeChatEndpoint({
        geminiApiKey: 'test-key-placeholder',
        aiProvider,
        body: {
          message: 'Help me with Newton laws',
          mode,
          context: {
            subjectName: 'Physics',
            topicName: 'Motion & Mechanics',
            learningLevel: 'School',
          },
          history: [
            { role: 'user', content: 'What is force?' },
            { role: 'assistant', content: 'Force is a push or pull that changes motion.' },
          ],
        },
      });

      expect(res.status).toBe(200);
      expect(res.json?.ok).toBe(true);
      expect(res.json?.data?.mode).toBe(mode);
      expect(res.json?.data?.reply).toContain(`${mode} response`);

      const call = generateContent.mock.calls[0]![0] as {
        contents: Array<{ role: string; parts: Array<{ text: string }> }>;
        config: { systemInstruction: string };
      };
      expect(call.contents).toHaveLength(3);
      expect(call.config.systemInstruction).toContain('Learning level: School');
      expect(call.config.systemInstruction).toContain('Physics');
      expect(call.config.systemInstruction).toContain('Motion & Mechanics');
    },
  );

  it('returns safe 502 on Gemini provider errors and 504 on timeout', async () => {
    const env = {
      nodeEnv: 'test',
      corsOrigins: ['http://localhost:5173'],
      requestBodyLimitBytes: 65_536,
      geminiApiKey: 'test-key-placeholder',
      geminiModel: 'gemini-3.5-flash-lite',
      aiTimeoutMs: 1000,
    };

    const failProvider = createGeneralGeminiProvider(env, () => ({
      models: {
        generateContent: vi.fn().mockRejectedValue(new Error('Internal upstream failure')),
      },
    }));
    const failRes = await invokeChatEndpoint({
      geminiApiKey: 'test-key-placeholder',
      aiProvider: failProvider,
      body: { message: 'Explain atoms', mode: 'explain' },
    });
    expect(failRes.status).toBe(502);
    expect(failRes.json?.error?.code).toBe('AI_PROVIDER_ERROR');

    const timeoutProvider = createGeneralGeminiProvider(env, () => ({
      models: {
        generateContent: vi
          .fn()
          .mockRejectedValue(Object.assign(new Error('Aborted'), { name: 'AbortError' })),
      },
    }));
    const timeoutRes = await invokeChatEndpoint({
      geminiApiKey: 'test-key-placeholder',
      aiProvider: timeoutProvider,
      body: { message: 'Explain atoms', mode: 'explain' },
    });
    expect(timeoutRes.status).toBe(504);
    expect(timeoutRes.json?.error?.code).toBe('AI_TIMEOUT');
  });

  it('keeps api/v1/tutor/chat.ts self-contained for Vercel without relative imports', async () => {
    const source = readFileSync(resolve('api/v1/tutor/chat.ts'), 'utf8');
    expect(source).not.toMatch(/from\s+['"]\.\.?\//);

    const compiled = await transform(source, { loader: 'ts', format: 'esm' });
    expect(compiled.code).not.toMatch(/\.ts['"]/);
    expect(compiled.code).toContain('@google/genai');
  });
});
