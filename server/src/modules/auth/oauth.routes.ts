import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Router, type RequestHandler } from 'express';

import passport from '../../lib/passport';
import { env, features, isProd } from '../../config/env';
import { AppError } from '../../core/AppError';
import type { UserDoc } from '../users/user.model';
import { startSession } from './auth.service';

type Provider = 'google' | 'github';

const STATE_COOKIE = 'oauth_state';

const stateCookie = {
  httpOnly: true,
  secure: isProd,
  sameSite: 'lax' as const,
  path: '/api/v1/auth',
  maxAge: 10 * 60 * 1000,
};

const failUrl = (code: string) =>
  env.CLIENT_URL + '/sign-in?error=' + code;

const safeEqual = (a: string, b: string) =>
  a.length === b.length &&
  timingSafeEqual(Buffer.from(a), Buffer.from(b));

const enabled = (p: Provider): RequestHandler => (_req, _res, next) =>
  features[p] ? next() : next(AppError.notFound('Sign-in method'));

const start =
  (provider: Provider, scope: string[]): RequestHandler =>
  (req, res, next) => {
    const state = randomBytes(16).toString('hex');

    res.cookie(STATE_COOKIE, state, stateCookie);

    passport.authenticate(provider, {
      session: false,
      scope,
      state,
    })(req, res, next);
  };

const verifyState: RequestHandler = (req, res, next) => {
  const expected = req.cookies?.[STATE_COOKIE];
  const actual = req.query.state;

  res.clearCookie(STATE_COOKIE, stateCookie);

  if (
    typeof expected !== 'string' ||
    typeof actual !== 'string' ||
    !safeEqual(expected, actual)
  ) {
    return void res.redirect(failUrl('oauth_state'));
  }

  if (req.query.error) {
    return void res.redirect(failUrl('oauth_denied'));
  }

  next();
};

const finish =
  (provider: Provider): RequestHandler =>
  (req, res, next) =>
    passport.authenticate(
      provider,
      { session: false },
      (err: unknown, user: UserDoc | false, info?: { code?: string }) => {
        try {
          if (err) {
            req.log.error({ err }, 'oauth failed');
            return res.redirect(failUrl('oauth'));
          }

          if (!user) {
            return res.redirect(failUrl(info?.code ?? 'oauth'));
          }

          startSession(res, user);
          res.redirect(env.CLIENT_URL + '/app');
        } catch (e) {
          next(e);
        }
      },
    )(req, res, next);

const router = Router();

router.get('/google', enabled('google'), start('google', ['profile', 'email']));
router.get('/google/callback', enabled('google'), verifyState, finish('google'));

router.get('/github', enabled('github'), start('github', ['user:email']));
router.get('/github/callback', enabled('github'), verifyState, finish('github'));

export default router;