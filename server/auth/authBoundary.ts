import type { IncomingMessage } from 'node:http';
import type { ServerEnv } from '../config/env.ts';
import { NotImplementedError, UnauthorizedError } from '../lib/errors.ts';

export type AuthStatus = 'not_configured' | 'configured_unverified';

export interface AuthenticatedUser {
  readonly userId: string;
  readonly provider: 'supabase';
}

export interface AuthBoundary {
  readonly status: AuthStatus;
  readonly provider: 'supabase';
  verifyRequest: (req: IncomingMessage) => Promise<AuthenticatedUser>;
}

/**
 * Authentication abstraction for future Supabase Auth integration.
 * Never trusts client-supplied owner IDs (e.g. x-user-id headers).
 */
export function createAuthBoundary(env: ServerEnv): AuthBoundary {
  const isConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
  const status: AuthStatus = isConfigured ? 'configured_unverified' : 'not_configured';

  return {
    status,
    provider: 'supabase',
    verifyRequest: async (req: IncomingMessage): Promise<AuthenticatedUser> => {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new UnauthorizedError('Missing or invalid Authorization bearer token.');
      }

      const token = authHeader.slice('Bearer '.length).trim();
      if (!token) {
        throw new UnauthorizedError('Missing or invalid Authorization bearer token.');
      }

      if (status === 'not_configured') {
        throw new NotImplementedError('Authentication provider is not configured on this server.');
      }

      throw new NotImplementedError(
        'Server-side JWT verification is not yet connected to Supabase Auth.',
      );
    },
  };
}
