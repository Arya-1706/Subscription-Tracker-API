import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../core/AppError';

export const signSession = (userId: string, tokenVersion: number) =>
  jwt.sign(
    { sub: userId, tv: tokenVersion },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.JWT_EXPIRES_IN_DAYS * 86_400,
    },
  );

export function verifySession(token: string) {
  const p = jwt.verify(token, env.JWT_SECRET, {
    algorithms: ['HS256'],
  });

  if (
    typeof p === 'string' ||
    typeof p.sub !== 'string' ||
    typeof p.tv !== 'number'
  ) {
    throw AppError.unauthorized('Invalid session, please sign in again');
  }

  return {
    userId: p.sub,
    tokenVersion: p.tv,
  };
}