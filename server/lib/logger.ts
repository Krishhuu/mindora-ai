const SENSITIVE_KEY_PATTERN =
  /^(authorization|cookie|set-cookie|token|access_token|refresh_token|apikey|api_key|secret|password|service_role_key|supabaseServiceRoleKey|databaseUrl|aiApiKey)$/i;

export type LogLevel = 'info' | 'warn' | 'error';

export function redactSensitiveFields(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitiveFields);
  }
  if (typeof value === 'object' && value !== null) {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = '[REDACTED]';
      } else {
        out[key] = redactSensitiveFields(val);
      }
    }
    return out;
  }
  return value;
}

export interface Logger {
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, meta?: Record<string, unknown>) => void;
}

export function createLogger(silent = false): Logger {
  const emit = (level: LogLevel, message: string, meta?: Record<string, unknown>) => {
    if (silent) return;
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(meta ? { meta: redactSensitiveFields(meta) } : {}),
    };
    const line = JSON.stringify(entry);
    if (level === 'error') {
      console.error(line);
    } else if (level === 'warn') {
      console.warn(line);
    } else {
      console.info(line);
    }
  };

  return {
    info: (message, meta) => emit('info', message, meta),
    warn: (message, meta) => emit('warn', message, meta),
    error: (message, meta) => emit('error', message, meta),
  };
}
