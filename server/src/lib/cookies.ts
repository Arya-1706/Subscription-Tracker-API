import type { Response } from 'express';
import { env, isProd } from '../config/env';

export const SESSION_COOKIE = 'token';

const base = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'lax' as const,
  path: '/',
};

export const setSessionCookie = (res: Response, token: string) =>
  res.cookie(SESSION_COOKIE, token, {
    ...base,
    maxAge: env.JWT_EXPIRES_IN_DAYS * 86_400_000,
  });

export const clearSessionCookie = (res: Response) =>
  res.clearCookie(SESSION_COOKIE, base);