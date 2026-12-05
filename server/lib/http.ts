import type { IncomingMessage, ServerResponse } from 'node:http';
import { AppError, PayloadTooLargeError, ValidationError } from './errors.ts';

export interface ApiSuccessEnvelope<T> {
  ok: true;
  data: T;
  requestId: string;
}

export interface ApiErrorEnvelope {
  ok: false;
  error: {
    code: string;
    message: string;
    requestId: string;
    details?: Record<string, unknown>;
  };
}

export function sendJson<T>(
  res: ServerResponse,
  statusCode: number,
  data: T,
  requestId: string,
): void {
  const payload: ApiSuccessEnvelope<T> = {
    ok: true,
    data,
    requestId,
  };
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export function sendError(res: ServerResponse, error: unknown, requestId: string): void {
  const isAppError = error instanceof AppError;
  const statusCode = isAppError ? error.statusCode : 500;
  const code = isAppError ? error.code : 'INTERNAL_ERROR';
  const message = isAppError ? error.message : 'An unexpected server error occurred.';

  const payload: ApiErrorEnvelope = {
    ok: false,
    error: {
      code,
      message,
      requestId,
      ...(isAppError && error.details ? { details: error.details } : {}),
    },
  };

  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  const preParsed = (req as IncomingMessage & { body?: unknown }).body;
  if (preParsed !== undefined) {
    if (typeof preParsed === 'string') {
      if (Buffer.byteLength(preParsed, 'utf8') > maxBytes) {
        throw new PayloadTooLargeError(`Request body exceeds ${maxBytes} bytes limit.`);
      }
      try {
        return JSON.parse(preParsed) as unknown;
      } catch {
        throw new ValidationError('Request body must be valid JSON.');
      }
    }
    const serializedBytes = Buffer.byteLength(JSON.stringify(preParsed) ?? '', 'utf8');
    if (serializedBytes > maxBytes) {
      throw new PayloadTooLargeError(`Request body exceeds ${maxBytes} bytes limit.`);
    }
    return preParsed;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new PayloadTooLargeError(`Request body exceeds ${maxBytes} bytes limit.`);
    }
    chunks.push(buf);
  }

  if (totalBytes === 0) {
    return {};
  }

  const rawText = Buffer.concat(chunks).toString('utf8');
  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    throw new ValidationError('Request body must be valid JSON.');
  }
}
