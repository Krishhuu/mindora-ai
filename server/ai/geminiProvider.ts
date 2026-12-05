import { GoogleGenAI } from '@google/genai';
import type { ServerEnv } from '../config/env.ts';
import { AppError } from '../lib/errors.ts';
import type { Logger } from '../lib/logger.ts';

export interface TutorHistoryTurn {
  role: 'student' | 'tutor';
  content: string;
}

export interface BinarySearchTutorContext {
  array: readonly number[];
  target: number;
  stepNumber: number;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  isComplete?: boolean;
}

export interface GeminiTutorRequest {
  message: string;
  history: readonly TutorHistoryTurn[];
  context?: BinarySearchTutorContext;
}

export interface GeminiTutorResponse {
  reply: string;
  model: string;
  provider: 'gemini';
}

export interface AiTutorProvider {
  generateBinarySearchReply(request: GeminiTutorRequest): Promise<GeminiTutorResponse>;
}

export const BINARY_SEARCH_SYSTEM_INSTRUCTION = `You are Mindora, a patient, encouraging programming teacher helping a beginner understand Binary Search.

Guidelines:
- Always use zero-based array indexing.
- Explain concepts clearly in beginner-friendly language without jargon overload.
- Guide the student step by step using low, high, and mid = Math.floor((low + high) / 2).
- Explain why the search range shrinks: if array[mid] < target, the target cannot be in the left half (indices <= mid), so low becomes mid + 1; if array[mid] > target, the target cannot be in the right half (indices >= mid), so high becomes mid - 1.
- When the student makes a mistake, explain gently why that choice is incorrect using the current array[mid] and target values, then nudge them toward the right reasoning.
- Give contextual hints when asked, and provide a clear worked solution if the student explicitly asks for the full solution or the search is complete.
- Keep responses concise (typically 2-5 short sentences or a brief bulleted breakdown) and reference the student's current step context when provided.`;

function formatContextBlock(context: BinarySearchTutorContext): string {
  const arrayPreview = `[${context.array.join(', ')}]`;
  return [
    'Current Binary Search visualisation state (zero-based indexing):',
    `- Sorted array: ${arrayPreview}`,
    `- Target: ${context.target}`,
    `- Step ${context.stepNumber}: low = ${context.low}, high = ${context.high}, mid = ${context.mid}, array[mid] = ${context.midValue}`,
    `- Search complete: ${context.isComplete ? 'yes' : 'no'}`,
  ].join('\n');
}

function buildContents(request: GeminiTutorRequest) {
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  for (const turn of request.history) {
    contents.push({
      role: turn.role === 'student' ? 'user' : 'model',
      parts: [{ text: turn.content }],
    });
  }

  const promptText = request.context
    ? `${formatContextBlock(request.context)}\n\nStudent message: ${request.message}`
    : request.message;

  contents.push({
    role: 'user',
    parts: [{ text: promptText }],
  });

  return contents;
}

export interface GeminiContentTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface GeminiClientLike {
  models: {
    generateContent(params: {
      model: string;
      contents: GeminiContentTurn[];
      config?: {
        systemInstruction?: string;
        temperature?: number;
        maxOutputTokens?: number;
        abortSignal?: AbortSignal;
      };
    }): Promise<{ text?: string | null }>;
  };
}

function extractSafeProviderError(error: unknown): {
  errorName: string;
  providerStatus?: number;
  safeMessage: string;
} {
  const errObj = error as { name?: unknown; status?: unknown; message?: unknown } | null;
  const errorName = typeof errObj?.name === 'string' ? errObj.name : 'UnknownError';
  const providerStatus = typeof errObj?.status === 'number' ? errObj.status : undefined;
  const rawMsg = typeof errObj?.message === 'string' ? errObj.message : 'Unknown provider error';
  const safeMessage = rawMsg
    .replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]')
    .slice(0, 300);

  return {
    errorName,
    ...(providerStatus !== undefined ? { providerStatus } : {}),
    safeMessage,
  };
}

export function createGeminiTutorProvider(
  env: ServerEnv,
  clientFactory?: (apiKey: string) => GeminiClientLike,
  logger?: Logger,
): AiTutorProvider {
  return {
    async generateBinarySearchReply(request: GeminiTutorRequest): Promise<GeminiTutorResponse> {
      if (!env.geminiApiKey) {
        throw new AppError(
          503,
          'AI_NOT_CONFIGURED',
          'Gemini AI tutor is not configured on the server. Set GEMINI_API_KEY in your local environment.',
        );
      }

      const client: GeminiClientLike = clientFactory
        ? clientFactory(env.geminiApiKey)
        : new GoogleGenAI({ apiKey: env.geminiApiKey });

      const controller = new AbortController();
      const timeoutHandle = setTimeout(() => {
        controller.abort();
      }, env.aiTimeoutMs);

      try {
        const response = await client.models.generateContent({
          model: env.geminiModel,
          contents: buildContents(request),
          config: {
            systemInstruction: BINARY_SEARCH_SYSTEM_INSTRUCTION,
            temperature: 0.4,
            maxOutputTokens: 700,
            abortSignal: controller.signal,
          },
        });

        const reply = response.text?.trim();
        if (!reply) {
          throw new AppError(
            502,
            'AI_EMPTY_RESPONSE',
            'The Gemini AI tutor returned an empty response. Please try again.',
          );
        }

        return {
          reply,
          model: env.geminiModel,
          provider: 'gemini',
        };
      } catch (error) {
        if (error instanceof AppError) {
          throw error;
        }
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
          logger?.warn('ai_provider_timeout', {
            provider: 'gemini',
            model: env.geminiModel,
            timeoutMs: env.aiTimeoutMs,
          });
          throw new AppError(
            504,
            'AI_TIMEOUT',
            'The AI tutor took too long to respond. Please try again.',
          );
        }

        const safeError = extractSafeProviderError(error);
        logger?.warn('ai_provider_failed', {
          provider: 'gemini',
          model: env.geminiModel,
          ...safeError,
        });

        if (safeError.providerStatus === 404) {
          throw new AppError(
            502,
            'AI_MODEL_UNAVAILABLE',
            `The configured Gemini model (${env.geminiModel}) is unavailable. Update GEMINI_MODEL on the server.`,
          );
        }

        if (safeError.providerStatus === 429) {
          throw new AppError(
            429,
            'AI_RATE_LIMITED',
            'Gemini API quota or rate limit was reached. Please wait a moment and try again.',
          );
        }

        throw new AppError(
          502,
          'AI_PROVIDER_ERROR',
          'Unable to reach the Gemini AI tutor right now. Please try again.',
        );
      } finally {
        clearTimeout(timeoutHandle);
      }
    },
  };
}
