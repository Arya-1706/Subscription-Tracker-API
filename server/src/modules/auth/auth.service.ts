import type { Response } from 'express';
import { AppError } from '../../core/AppError';
import { setSessionCookie } from '../../lib/cookies';
import { hashPassword, verifyPassword } from '../../lib/passwords';
import { signSession } from '../../lib/tokens';
import { User } from '../users/user.model';
import type { SignInBody, SignUpBody } from './auth.schema';

export async function signUp(input: SignUpBody) {
  // Telling someone the email is taken is a deliberate trade-off: better
  // sign-up UX, a small enumeration risk. The sign-up rate limit contains it.
  if (await User.exists({ email: input.email })) {
    throw AppError.conflict(
      'An account with this email already exists. Try signing in.',
      'EMAIL_TAKEN',
    );
  }

  // Two simultaneous sign-ups are stopped by the unique index and mapped to
  // EMAIL_TAKEN in the error pipeline.
  return User.create({
    name: input.name,
    email: input.email,
    password: await hashPassword(input.password),
  });
}

export async function signIn({ email, password }: SignInBody) {
  const user = await User.findOne({ email }).select('+password +tokenVersion');

  const ok = await verifyPassword(password, user?.password);

  // OAuth-only accounts have no password: same generic failure.
  if (!user || !ok) {
    throw AppError.unauthorized('Incorrect email or password');
  }

  return user;
}

export const signOutEverywhere = (userId: string) =>
  User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });

export const startSession = (
  res: Response,
  user: { id: string; tokenVersion: number },
) => setSessionCookie(res, signSession(user.id, user.tokenVersion));