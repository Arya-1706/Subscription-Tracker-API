import mongoose from 'mongoose';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/mailer', () => ({
  sendMail: vi.fn().mockResolvedValue(undefined),
}));

import { connectDB } from '../src/db/connect';
import { sendMail } from '../src/lib/mailer';
import { checkBudget } from '../src/modules/reminders/budget.service';
import { Subscription } from '../src/modules/subscriptions/subscription.model';
import { User } from '../src/modules/users/user.model';

beforeAll(connectDB);

beforeEach(async () => {
  await mongoose.connection.db!.dropDatabase();
  vi.clearAllMocks();
});

describe('budget service', () => {
  it('sends only one alert when concurrent checks exceed the budget', async () => {
    const user = await User.create({
      name: 'Test User',
      email: 'budget@example.com',
      settings: {
        currency: 'INR',
        monthlyBudget: 100,
        budgetAlertMonth: null,
      },
    });

    await Subscription.create({
      user: user._id,
      name: 'Netflix',
      price: 500,
      currency: 'INR',
      frequency: 'monthly',
      category: 'entertainment',
      status: 'active',
      isTrial: false,
      startDate: new Date('2026-01-01T00:00:00.000Z'),
      renewalDate: new Date('2027-01-01T00:00:00.000Z'),
    });

    await Promise.all([
      checkBudget(user.id),
      checkBudget(user.id),
    ]);

    expect(sendMail).toHaveBeenCalledTimes(1);
  });
});