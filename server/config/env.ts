export type NodeEnvironment = 'development' | 'test' | 'production';

export interface ServerEnv {
  nodeEnv: NodeEnvironment;
  port: number;
  corsOrigins: readonly string[];
  requestBodyLimitBytes: number;
  databaseUrl?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  supabaseServiceRoleKey?: string;
  aiProvider?: string;
  aiApiKey?: string;
}

const VALID_NODE_ENVS: ReadonlySet<NodeEnvironment> = new Set([
  'development',
  'test',
  'production',
]);

function parsePort(raw: string | undefined): number {
  if (!raw) {
    return 3001;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) {
    throw new Error(`Invalid PORT environment variable: "${raw}". Expected an integer 0-65535.`);
  }
  return parsed;
}

function parseCorsOrigins(raw: string | undefined): string[] {
  const value = raw?.trim() || 'http://localhost:5173';
  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error('CORS_ORIGIN must contain at least one valid origin.');
  }

  for (const origin of origins) {
    if (origin === '*') {
      throw new Error('Wildcard "*" is not permitted in CORS_ORIGIN.');
    }
    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`Invalid CORS_ORIGIN URL: "${origin}".`);
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error(`Unsupported CORS_ORIGIN protocol in "${origin}".`);
    }
  }

  return origins;
}

function parseBodyLimit(raw: string | undefined): number {
  if (!raw) {
    return 65_536; // 64 KiB default for JSON API requests
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 10_485_760) {
    throw new Error(
      `Invalid REQUEST_BODY_LIMIT_BYTES: "${raw}". Expected an integer between 1 and 10485760.`,
    );
  }
  return parsed;
}

function optionalNonEmpty(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

export function loadServerEnv(source: Record<string, string | undefined> = process.env): ServerEnv {
  const rawEnv = source.NODE_ENV?.trim() || 'development';
  if (!VALID_NODE_ENVS.has(rawEnv as NodeEnvironment)) {
    throw new Error(`Invalid NODE_ENV: "${rawEnv}". Expected development, test, or production.`);
  }

  const supabaseUrl = optionalNonEmpty(source.SUPABASE_URL);
  if (supabaseUrl) {
    try {
      new URL(supabaseUrl);
    } catch {
      throw new Error('Invalid SUPABASE_URL: must be a valid URL.');
    }
  }

  return {
    nodeEnv: rawEnv as NodeEnvironment,
    port: parsePort(source.PORT),
    corsOrigins: parseCorsOrigins(source.CORS_ORIGIN),
    requestBodyLimitBytes: parseBodyLimit(source.REQUEST_BODY_LIMIT_BYTES),
    databaseUrl: optionalNonEmpty(source.DATABASE_URL),
    supabaseUrl,
    supabaseAnonKey: optionalNonEmpty(source.SUPABASE_ANON_KEY),
    supabaseServiceRoleKey: optionalNonEmpty(source.SUPABASE_SERVICE_ROLE_KEY),
    aiProvider: optionalNonEmpty(source.AI_PROVIDER),
    aiApiKey: optionalNonEmpty(source.AI_API_KEY),
  };
}
