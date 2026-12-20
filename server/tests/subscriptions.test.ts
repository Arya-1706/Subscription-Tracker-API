import mongoose from 'mongoose';
import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { connectDB } from '../src/db/connect';

vi.mock('../src/modules/reminders/reminders.service', () => ({
  scheduleReminders: vi.fn(),
  rescheduleReminders: vi.fn(),
  cancelReminders: vi.fn(),
}));

vi.mock('../src/modules/reminders/budget.service', () => ({
  checkBudget: vi.fn(),
}));

const app = createApp();
const api = '/api/v1/subscriptions';

const payload = (over = {}) => ({
  name: 'Netflix',
  price: 649,
  frequency: 'monthly',
  category: 'entertainment',
  startDate: '2026-01-31',
  ...over,
});

async function signedIn(email: string) {
  const agent = request.agent(app);

  await agent
    .post('/api/v1/auth/sign-up')
    .send({
      name: 'Test User',
      email,
      password: 'correct-horse-battery',
    })
    .expect(201);

  return agent;
}

beforeAll(connectDB);

beforeEach(async () => {
  await mongoose.connection.db!.dropDatabase();
});

describe('subscriptions', () => {
  it('creates a subscription with a future renewal date and no internal fields', async () => {
    const a = await signedIn('a@example.com');

    const res = await a.post(api).send(payload()).expect(201);

    expect(
      new Date(res.body.data.renewalDate).getTime(),
    ).toBeGreaterThan(Date.now());

    expect(res.body.data.workflowRunId).toBeUndefined();
    expect(res.body.data.currency).toBe('INR');
  });

  it("keeps users apart: someone else's subscription is a 404 everywhere", async () => {
    const a = await signedIn('a@example.com');
    const b = await signedIn('b@example.com');

    const id = (
      await a.post(api).send(payload()).expect(201)
    ).body.data._id;

    await b.get(api + '/' + id).expect(404);
    await b.patch(api + '/' + id).send({ price: 1 }).expect(404);
    await b.post(api + '/' + id + '/cancel').expect(404);
    await b.delete(api + '/' + id).expect(404);

    expect((await b.get(api).expect(200)).body.data).toHaveLength(0);
  });

  it('rejects fields the client must not control', async () => {
    const a = await signedIn('a@example.com');

    await a
      .post(api)
      .send(payload({ status: 'canceled' }))
      .expect(400);

    await a
      .post(api)
      .send(payload({ user: '64b000000000000000000000' }))
      .expect(400);
  });

  it('validates trials and reports which field is wrong', async () => {
    const a = await signedIn('a@example.com');

    const res = await a
      .post(api)
      .send(payload({ isTrial: true }))
      .expect(400);

    expect(res.body.details[0].path).toBe('trialEndsAt');
  });

  it('treats a malformed id as not found, not a server error', async () => {
    const a = await signedIn('a@example.com');

    await a.get(api + '/not-an-id').expect(404);
  });

  it('is idempotent on cancel and refuses keep-trial on a normal subscription', async () => {
    const a = await signedIn('a@example.com');

    const id = (
      await a.post(api).send(payload()).expect(201)
    ).body.data._id;

    await a.post(api + '/' + id + '/cancel').expect(200);
    await a.post(api + '/' + id + '/cancel').expect(200);

    const again = (
      await a.post(api).send(payload()).expect(201)
    ).body.data._id;

    const res = await a
      .post(api + '/' + again + '/keep-trial')
      .expect(409);

    expect(res.body.code).toBe('NOT_A_TRIAL');
  });

  it('stops at the per-user limit', async () => {
    const a = await signedIn('a@example.com');

    for (let i = 0; i < 3; i++) {
      await a.post(api).send(payload()).expect(201);
    }

    const res = await a.post(api).send(payload()).expect(409);

    expect(res.body.code).toBe('LIMIT_REACHED');
  });
});