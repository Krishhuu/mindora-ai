import type { AuthStatus } from '../../auth/authBoundary.ts';
import type { ServerEnv } from '../../config/env.ts';
import type { DatabaseStatus } from '../../db/client.ts';

export interface HealthCheckResponse {
  status: 'ok';
  service: 'mindora-api';
  version: 'v1';
  environment: ServerEnv['nodeEnv'];
  timestamp: string;
  capabilities: {
    database: DatabaseStatus;
    auth: AuthStatus;
    aiGateway: 'not_configured' | 'configured_unconnected';
  };
}

export function buildHealthResponse(
  env: ServerEnv,
  dbStatus: DatabaseStatus,
  authStatus: AuthStatus,
): HealthCheckResponse {
  return {
    status: 'ok',
    service: 'mindora-api',
    version: 'v1',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    capabilities: {
      database: dbStatus,
      auth: authStatus,
      aiGateway: env.aiApiKey ? 'configured_unconnected' : 'not_configured',
    },
  };
}
