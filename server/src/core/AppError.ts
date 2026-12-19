export type ErrorCode =
  | 'BAD_REQUEST'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'EMAIL_TAKEN'
  | 'LIMIT_REACHED'
  | 'NOT_A_TRIAL'
  | 'PAYLOAD_TOO_LARGE'
  | 'TOO_MANY_REQUESTS'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static badRequest = (m: string, details?: unknown) =>
    new AppError(400, 'BAD_REQUEST', m, details);

  static unauthorized = (m = 'Please sign in to continue') =>
    new AppError(401, 'UNAUTHORIZED', m);

  static notFound = (what = 'Resource') =>
    new AppError(404, 'NOT_FOUND', what + ' not found');

  static conflict = (m: string, code: ErrorCode = 'CONFLICT') =>
    new AppError(409, code, m);

  static tooMany = (m: string) =>
    new AppError(429, 'TOO_MANY_REQUESTS', m);
}