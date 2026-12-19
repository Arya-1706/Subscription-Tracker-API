import mongoose from 'mongoose';
import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { connectDB } from '../src/db/connect';

const app = createApp();
const api = '/api/v1/auth';

const person = {
  name: 'Asha',
  email: 'asha@example.com',
  password: 'correct-horse-battery',
};

beforeAll(connectDB);

beforeEach(async () => {
  await mongoose.connection.db!.dropDatabase();
});

describe('auth', () => {
  it('signs up with an HttpOnly cookie and never returns the password', async () => {
    const res = await request(app).post(api + '/sign-up').send(person).expect(201);

    expect(res.body.data).toMatchObject({
      name: 'Asha',
      email: person.email,
    });

    expect(JSON.stringify(res.body)).not.toContain('password');
    expect(res.headers['set-cookie']?.[0]).toMatch(/token=.*HttpOnly/);
  });

  it('treats emails case-insensitively and rejects duplicates', async () => {
    await request(app).post(api + '/sign-up').send(person).expect(201);

    const res = await request(app)
      .post(api + '/sign-up')
      .send({ ...person, email: 'ASHA@Example.com' })
      .expect(409);

    expect(res.body.code).toBe('EMAIL_TAKEN');
  });

  it('answers unknown email and wrong password identically', async () => {
    await request(app).post(api + '/sign-up').send(person);

    const wrong = await request(app)
      .post(api + '/sign-in')
      .send({ email: person.email, password: 'nope-nope-nope' })
      .expect(401);

    const unknown = await request(app)
      .post(api + '/sign-in')
      .send({ email: 'ghost@example.com', password: 'nope-nope-nope' })
      .expect(401);

    expect(wrong.body.error).toBe(unknown.body.error);
  });

  it('rejects unknown fields and weak passwords with field details', async () => {
    const res = await request(app)
      .post(api + '/sign-up')
      .send({ ...person, password: 'short', isAdmin: true })
      .expect(400);

    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  it('needs a session for /me', async () => {
    await request(app).get(api + '/me').expect(401);

    const agent = request.agent(app); // keeps cookies between calls

    await agent.post(api + '/sign-up').send(person);

    const me = await agent.get(api + '/me').expect(200);

    expect(me.body.data.email).toBe(person.email);
  });

  it('sign-out-all invalidates cookies that were already issued', async () => {
    const signUp = await request(app).post(api + '/sign-up').send(person);
    const cookie = signUp.headers['set-cookie'] as unknown as string[];

    await request(app).get(api + '/me').set('Cookie', cookie).expect(200);

    await request(app)
      .post(api + '/sign-out-all')
      .set('Cookie', cookie)
      .expect(204);

    await request(app).get(api + '/me').set('Cookie', cookie).expect(401);
  });
});