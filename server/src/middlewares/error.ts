import type { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { ZodError } from 'zod';
import { AppError, type ErrorCode } from '../core/AppError';

interface Normalized {
  status: number;
  code: ErrorCode;
  message: string;
  details?: unknown;
}

function normalize(err: unknown): Normalized {
  if (err instanceof AppError) {
    return {
      status: err.status,
      code: err.code,
      message: err.message,
      details: err.details,
    };
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({
      path: i.path.join('.'),
      message: i.message,
    }));

    const first = details[0];
    const message = first
      ? (first.path ? first.path + ': ' : '') + first.message
      : 'Invalid request';

    return { status: 400, code: 'VALIDATION_ERROR', message, details };
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({
      path: e.path,
      message: e.message,
    }));

    return {
      status: 400,
      code: 'VALIDATION_ERROR',
      message: details[0]?.message ?? 'Invalid data',
      details,
    };
  }

  if (err instanceof mongoose.Error.CastError) {
    return { status: 400, code: 'BAD_REQUEST', message: 'Invalid value for ' + err.path };
  }

  const networkCode = (err as NodeJS.ErrnoException)?.code;

if (
    err instanceof mongoose.Error.MongooseServerSelectionError ||
    ['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT'].includes(
      networkCode ?? '',
    )
  ) {
    return {
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      message: 'The service is temporarily unavailable. Please try again.',
    };
  }

  if (err instanceof jwt.TokenExpiredError) {
    return {
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Your session has expired, please sign in again',
    };
  }

  if (err instanceof jwt.JsonWebTokenError) {
    return {
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Invalid session, please sign in again',
    };
  }

  const e = err as {
    code?: number;
    keyPattern?: Record<string, unknown>;
    type?: string;
  };

  if (e?.code === 11000) {
    const field = Object.keys(e.keyPattern ?? {})[0];

    return field === 'email'
      ? {
          status: 409,
          code: 'EMAIL_TAKEN',
          message: 'An account with this email already exists',
        }
      : { status: 409, code: 'CONFLICT', message: 'That already exists' };
  }

  if (e?.type === 'entity.parse.failed') {
    return { status: 400, code: 'BAD_REQUEST', message: 'Request body is not valid JSON' };
  }

  if (e?.type === 'entity.too.large') {
    return { status: 413, code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large' };
  }

  return {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong on our side. Please try again.',
  };
}

export const notFound: RequestHandler = (_req, _res, next) =>
  next(AppError.notFound('Route'));

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  console.error('ORIGINAL REQUEST ERROR:', err);

  const { status, code, message, details } = normalize(err);

  if (status >= 500) req.log.error({ err }, 'request failed');
  else req.log.warn({ code, status }, message);

  res.status(status).json({
    success: false,
    error: message,
    code,
    ...(details ? { details } : {}),
    requestId: req.id,
  });
};