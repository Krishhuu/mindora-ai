import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ServerEnv } from '../config/env.ts';

export function applySecurityHeaders(res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Cache-Control', 'no-store');
}

function isSameOrigin(origin: string, req: IncomingMessage): boolean {
  const forwardedHost = req.headers['x-forwarded-host'];
  const hostHeader = Array.isArray(forwardedHost)
    ? forwardedHost[0]
    : (forwardedHost ?? req.headers.host);
  if (!hostHeader) {
    return false;
  }
  try {
    const parsedOrigin = new URL(origin);
    return (
      (parsedOrigin.protocol === 'http:' || parsedOrigin.protocol === 'https:') &&
      parsedOrigin.host === hostHeader
    );
  } catch {
    return false;
  }
}

export function applyCorsHeaders(
  req: IncomingMessage,
  res: ServerResponse,
  env: ServerEnv,
): { isPreflight: boolean; originAllowed: boolean } {
  const origin = req.headers.origin;
  res.setHeader('Vary', 'Origin');

  if (!origin) {
    return { isPreflight: req.method === 'OPTIONS', originAllowed: true };
  }

  const originAllowed = env.corsOrigins.includes(origin) || isSameOrigin(origin, req);
  if (originAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '600');
  }

  return { isPreflight: req.method === 'OPTIONS', originAllowed };
}
