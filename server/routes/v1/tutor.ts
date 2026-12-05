import type {
  BinarySearchTutorContext,
  GeminiTutorRequest,
  TutorHistoryTurn,
} from '../../ai/geminiProvider.ts';
import { AppError, ValidationError } from '../../lib/errors.ts';
import { assertPlainObject, requireNonEmptyString } from '../../lib/validation.ts';

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 12;
const MAX_HISTORY_CONTENT_LENGTH = 1500;
const MAX_CONTEXT_ARRAY_LENGTH = 32;

function requireInteger(obj: Record<string, unknown>, field: string, min?: number): number {
  const value = obj[field];
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new ValidationError(`Context field "${field}" must be an integer.`, { field });
  }
  if (min !== undefined && value < min) {
    throw new ValidationError(`Context field "${field}" must be at least ${min}.`, { field });
  }
  return value;
}

function parseHistory(raw: unknown): TutorHistoryTurn[] {
  if (raw === undefined) {
    return [];
  }
  if (!Array.isArray(raw)) {
    throw new ValidationError('Field "history" must be an array.', { field: 'history' });
  }
  if (raw.length > MAX_HISTORY_TURNS) {
    throw new ValidationError(
      `Field "history" exceeds the maximum of ${MAX_HISTORY_TURNS} conversation turns.`,
      { field: 'history', maxTurns: MAX_HISTORY_TURNS },
    );
  }

  return raw.map((entry, index) => {
    const turnObj = assertPlainObject(entry);
    const role = turnObj.role;
    if (role !== 'student' && role !== 'tutor') {
      throw new ValidationError(
        `History turn at index ${index} must have role "student" or "tutor".`,
        { field: 'history', index },
      );
    }
    const content = requireNonEmptyString(turnObj, 'content', MAX_HISTORY_CONTENT_LENGTH);
    return { role, content };
  });
}

function parseContext(raw: unknown): BinarySearchTutorContext | undefined {
  if (raw === undefined) {
    return undefined;
  }
  const ctx = assertPlainObject(raw);

  if (!Array.isArray(ctx.array) || ctx.array.length === 0) {
    throw new ValidationError('Context field "array" must be a non-empty array of integers.', {
      field: 'context.array',
    });
  }
  if (ctx.array.length > MAX_CONTEXT_ARRAY_LENGTH) {
    throw new ValidationError(
      `Context field "array" exceeds maximum length of ${MAX_CONTEXT_ARRAY_LENGTH}.`,
      { field: 'context.array' },
    );
  }

  const array = ctx.array.map((item, idx) => {
    if (typeof item !== 'number' || !Number.isInteger(item)) {
      throw new ValidationError(`Context array element at index ${idx} must be an integer.`, {
        field: 'context.array',
        index: idx,
      });
    }
    return item;
  });

  const target = requireInteger(ctx, 'target');
  const stepNumber = requireInteger(ctx, 'stepNumber', 1);
  const low = requireInteger(ctx, 'low', 0);
  const high = requireInteger(ctx, 'high', 0);
  const mid = requireInteger(ctx, 'mid', 0);
  const midValue = requireInteger(ctx, 'midValue');

  if (ctx.isComplete !== undefined && typeof ctx.isComplete !== 'boolean') {
    throw new ValidationError('Context field "isComplete" must be a boolean.', {
      field: 'context.isComplete',
    });
  }

  const turnNumber =
    ctx.turnNumber !== undefined ? requireInteger(ctx, 'turnNumber', 1) : undefined;
  const hintsUsed = ctx.hintsUsed !== undefined ? requireInteger(ctx, 'hintsUsed', 0) : undefined;
  const clarificationsUsed =
    ctx.clarificationsUsed !== undefined ? requireInteger(ctx, 'clarificationsUsed', 0) : undefined;

  return {
    array,
    target,
    stepNumber,
    low,
    high,
    mid,
    midValue,
    ...(ctx.isComplete !== undefined ? { isComplete: ctx.isComplete } : {}),
    ...(turnNumber !== undefined ? { turnNumber } : {}),
    ...(hintsUsed !== undefined ? { hintsUsed } : {}),
    ...(clarificationsUsed !== undefined ? { clarificationsUsed } : {}),
  };
}

export function validateBinarySearchTutorRequest(body: unknown): GeminiTutorRequest {
  const obj = assertPlainObject(body);
  const message = requireNonEmptyString(obj, 'message', MAX_MESSAGE_LENGTH);
  const history = parseHistory(obj.history);
  const context = parseContext(obj.context);

  return {
    message,
    history,
    ...(context ? { context } : {}),
  };
}

export interface RateLimiter {
  check(key: string): void;
}

export function createSlidingWindowRateLimiter(maxRequests = 20, windowMs = 60_000): RateLimiter {
  const hits = new Map<string, number[]>();

  return {
    check(key: string): void {
      const now = Date.now();
      const cutoff = now - windowMs;
      const recent = (hits.get(key) ?? []).filter((ts) => ts > cutoff);
      if (recent.length >= maxRequests) {
        throw new AppError(
          429,
          'RATE_LIMITED',
          'Too many AI tutor requests. Please wait a moment before sending another question.',
        );
      }
      recent.push(now);
      hits.set(key, recent);
    },
  };
}
