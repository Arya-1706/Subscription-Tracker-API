import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../core/AppError';
import { clearSessionCookie, SESSION_COOKIE } from '../lib/cookies';
import { verifySession } from '../lib/tokens';
import { User } from '../modules/users/user.model';

const expired = () =>
  AppError.unauthorized('Your session has expired, please sign in again');

export const authorize: RequestHandler = async (req, res, next) => {
  const header = req.headers.authorization;

  const token =
    req.cookies?.[SESSION_COOKIE] ??
    (header?.startsWith('Bearer ') ? header.slice(7) : undefined);

  if (!token) throw AppError.unauthorized();

  try {
    const { userId, tokenVersion } = verifySession(token);

    const user = await User.findById(userId).select('+tokenVersion').lean();

    if (!user || user.tokenVersion !== tokenVersion) throw expired();

    req.userId = String(user._id);
  } catch (err) {
    // Only authentication failures clear the cookie and answer 401.
    if (!(err instanceof AppError || err instanceof jwt.JsonWebTokenError)) {
      throw err;
    }

    clearSessionCookie(res);
    throw err instanceof AppError ? err : expired();
  }

  next();
};