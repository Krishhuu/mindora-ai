export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: Record<string, unknown>;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication is required.') {
    super(401, 'UNAUTHORIZED', message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Access denied.') {
    super(403, 'FORBIDDEN', message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found.') {
    super(404, 'NOT_FOUND', message);
  }
}

export class PayloadTooLargeError extends AppError {
  constructor(message = 'Request payload exceeds size limit.') {
    super(413, 'PAYLOAD_TOO_LARGE', message);
  }
}

export class NotImplementedError extends AppError {
  constructor(message = 'Feature is not yet implemented.') {
    super(501, 'NOT_IMPLEMENTED', message);
  }
}

export class DatabaseError extends AppError {
  constructor(message = 'Database operation failed.', statusCode = 500) {
    super(statusCode, 'DATABASE_ERROR', message);
  }
}
