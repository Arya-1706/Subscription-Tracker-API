import { Router } from 'express';
import { AppError } from '../../core/AppError';
import { created, handle, noContent } from '../../core/handle';
import { clearSessionCookie } from '../../lib/cookies';
import { authorize } from '../../middlewares/authorize';
import { rateLimit } from '../../middlewares/rateLimit';
import { User } from '../users/user.model';
import { toPublicUser } from '../users/users.service';
import { signInBody, signUpBody } from './auth.schema';
import * as auth from './auth.service';

const router = Router();

const bodyEmail = (req: { body?: { email?: unknown } }) =>
  typeof req.body?.email === 'string' ? req.body.email.toLowerCase() : '';

router.post(
  '/sign-up',
  rateLimit({ name: 'sign-up', points: 5, windowSec: 3600 }),
  handle({ body: signUpBody }, async ({ body, res }) => {
    const user = await auth.signUp(body);
    auth.startSession(res, user);
    return created(toPublicUser(user));
  }),
);

router.post(
  '/sign-in',
  rateLimit({ name: 'sign-in-ip', points: 30, windowSec: 60 }),
  rateLimit({
    name: 'sign-in-account',
    points: 5,
    windowSec: 60,
    key: (req) => req.ip + ':' + bodyEmail(req),
  }),
  handle({ body: signInBody }, async ({ body, res }) => {
    const user = await auth.signIn(body);
    auth.startSession(res, user);
    return toPublicUser(user);
  }),
);

router.post(
  '/sign-out',
  handle({}, ({ res }) => {
    clearSessionCookie(res);
    return noContent();
  }),
);

router.post(
  '/sign-out-all',
  authorize,
  handle({}, async ({ userId, res }) => {
    await auth.signOutEverywhere(userId);
    clearSessionCookie(res);
    return noContent();
  }),
);

router.get(
  '/me',
  authorize,
  handle({}, async ({ userId }) => {
    const user = await User.findById(userId);
    if (!user) throw AppError.unauthorized();
    return toPublicUser(user);
  }),
);

export default router;