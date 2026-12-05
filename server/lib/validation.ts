import { ValidationError } from './errors.ts';

export function assertPlainObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new ValidationError('Request body must be a JSON object.');
  }
  return value as Record<string, unknown>;
}

export function requireNonEmptyString(
  obj: Record<string, unknown>,
  field: string,
  maxLength = 2000,
): string {
  const value = obj[field];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ValidationError(`Field "${field}" must be a non-empty string.`, { field });
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new ValidationError(`Field "${field}" exceeds maximum length of ${maxLength}.`, {
      field,
      maxLength,
    });
  }
  return trimmed;
}
