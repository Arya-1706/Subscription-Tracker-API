import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { nextChargeAfter } from '../lib/calc';

import type {
  Subscription,
  SubscriptionFrequency,
  SubscriptionCategory,
} from '../types/subscription';

dayjs.extend(utc);

const day = (offset: number) =>
  dayjs.utc().startOf('day').add(offset, 'day');

function make(
  id: string,
  name: string,
  price: number,
  frequency: SubscriptionFrequency,
  category: SubscriptionCategory,
  startedDaysAgo: number,
  extra: Partial<Subscription> = {},
): Subscription {
  const startDate = day(-startedDaysAgo).toISOString();

  const subscription: Subscription = {
    _id: `demo-${id}`,
    presetKey: id,
    name,
    price,
    currency: 'INR',
    frequency,
    category,
    status: 'active',
    isTrial: false,
    startDate,
    renewalDate: nextChargeAfter(
      new Date(startDate),
      frequency,
    ).toISOString(),
    user: 'demo',
    createdAt: new Date().toISOString(),
    ...extra,
  };

  return subscription;
}

export const demoSubscriptions = (): Subscription[] => [
  make('netflix', 'Netflix', 649, 'monthly', 'entertainment', 200),
  make('spotify', 'Spotify', 119, 'monthly', 'entertainment', 340),
  make('youtube', 'YouTube Premium', 149, 'monthly', 'entertainment', 90),
  make('chatgpt', 'ChatGPT Plus', 1999, 'monthly', 'productivity', 120),
  make('notion', 'Notion', 4000, 'yearly', 'productivity', 150),
  make('icloud', 'iCloud+', 75, 'monthly', 'other', 400),
  make('prime', 'Amazon Prime', 1499, 'yearly', 'entertainment', 300),
  make('gym', 'Gym membership', 1500, 'monthly', 'health', 45),
  make('duolingo', 'Duolingo Super', 6000, 'yearly', 'education', 20),
  make('paper', 'Weekend newspaper', 100, 'weekly', 'other', 70, {presetKey: 'news'}),
  make('gamepass', 'Xbox Game Pass', 499, 'monthly', 'entertainment', 15),

  make('figma', 'Figma Pro', 1200, 'monthly', 'productivity', 12, {
    isTrial: true,
    trialEndsAt: day(2).toISOString(),
    renewalDate: day(2).toISOString(),
  }),

  make('canva', 'Canva Pro', 500, 'monthly', 'productivity', 9, {
    isTrial: true,
    trialEndsAt: day(5).toISOString(),
    renewalDate: day(5).toISOString(),
  }),
];