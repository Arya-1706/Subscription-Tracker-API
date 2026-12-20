import mongoose from 'mongoose';
import { beforeAll, beforeEach, expect, it } from 'vitest';

import { connectDB } from '../src/db/connect';
import { hashPassword } from '../src/lib/passwords';
import { findOrCreateOAuthUser } from '../src/modules/auth/oauth.service';
import { User } from '../src/modules/users/user.model';

const google = {
  provider: 'google' as const,
  providerId: 'g-1',
  email: 'Asha@Example.com',
  name: 'A',
};

beforeAll(connectDB);

beforeEach(async () => {
  await mongoose.connection.db!.dropDatabase();
});

it('creates one verified user and finds the same one next time', async () => {
  const a = await findOrCreateOAuthUser(google);
  const b = await findOrCreateOAuthUser(google);

  expect(b.id).toBe(a.id);
  expect(a.emailVerified).toBe(true);
  expect(a.email).toBe('asha@example.com');
  expect(a.name.length).toBeGreaterThanOrEqual(2);
  expect(await User.countDocuments()).toBe(1);
});

it('merges providers that share a verified email', async () => {
  await findOrCreateOAuthUser(google);

  await findOrCreateOAuthUser({
    ...google,
    provider: 'github',
    providerId: 'gh-9',
  });

  const user = await User.findOne({ email: 'asha@example.com' });

  expect(user?.providers).toHaveLength(2);
  expect(await User.countDocuments()).toBe(1);
});

it('removes a never-verified password when the email is claimed through a provider (pre-hijacking)', async () => {
  await User.create({
    name: 'Mallory',
    email: 'asha@example.com',
    password: await hashPassword('attacker-chosen-pw'),
  });

  const user = await findOrCreateOAuthUser(google);

  const fresh = await User.findById(user.id).select(
    '+password +tokenVersion',
  );

  expect(fresh?.password).toBeUndefined();
  expect(fresh?.tokenVersion).toBe(1);
  expect(fresh?.emailVerified).toBe(true);
});