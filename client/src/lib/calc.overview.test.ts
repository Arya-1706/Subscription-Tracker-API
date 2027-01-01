import { describe, expect, it } from 'vitest';
import type { Subscription } from '../types/subscription';
import { buildOverviewData } from './overview';
import {
  monthlyEquivalentAt,
  topCategories,
  type CalcSub,
} from './calc';

const makeSubscription = (
  overrides: Partial<Subscription> = {},
): Subscription => ({
  _id: 'sub-1',
  name: 'Netflix',
  price: 500,
  currency: 'INR',
  frequency: 'monthly',
  category: 'entertainment',
  status: 'active',
  isTrial: false,
  startDate: '2026-01-01T00:00:00.000Z',
  renewalDate: '2027-01-15T00:00:00.000Z',
  ...overrides,
});

const makeCalcSub = (
  overrides: Partial<CalcSub> = {},
): CalcSub => ({
  _id: 'sub-1',
  name: 'Netflix',
  price: 500,
  currency: 'INR',
  frequency: 'monthly',
  category: 'entertainment',
  status: 'active',
  isTrial: false,
  startDate: new Date('2026-01-01T00:00:00.000Z'),
  renewalDate: new Date('2027-01-15T00:00:00.000Z'),
  ...overrides,
});

describe('topCategories', () => {
  it('folds the remaining categories into other', () => {
    const result = topCategories([
      { category: 'entertainment', monthly: 500 },
      { category: 'productivity', monthly: 300 },
      { category: 'education', monthly: 200 },
      { category: 'health', monthly: 100 },
      { category: 'other', monthly: 50 },
    ]);

    expect(result[0].category).toBe('entertainment');
    expect(result[0].percent).toBeGreaterThan(0);
    expect(result.some((item) => item.category === 'other')).toBe(true);
  });
});

describe('monthlyEquivalentAt', () => {
  it('ignores trials', () => {
    const result = monthlyEquivalentAt(
      [
        makeCalcSub({
          isTrial: true,
          price: 500,
        }),
      ],
      'INR',
      new Date('2026-01-15T00:00:00.000Z'),
    );

    expect(result).toBe(0);
  });

  it('respects subscription start dates', () => {
    const result = monthlyEquivalentAt(
      [
        makeCalcSub({
          startDate: new Date('2026-02-01T00:00:00.000Z'),
        }),
      ],
      'INR',
      new Date('2026-01-15T00:00:00.000Z'),
    );

    expect(result).toBe(0);
  });

  it('stops counting canceled subscriptions after cancellation', () => {
    const result = monthlyEquivalentAt(
      [
        makeCalcSub({
          status: 'canceled',
          canceledAt: new Date('2026-01-10T00:00:00.000Z'),
        }),
      ],
      'INR',
      new Date('2026-01-15T00:00:00.000Z'),
    );

    expect(result).toBe(0);
  });
});

describe('buildOverviewData', () => {
  it('returns active subscription statistics and upcoming payments', () => {
    const subscriptions = [
      makeSubscription({
        _id: 'sub-1',
        name: 'Netflix',
        renewalDate: '2027-01-15T00:00:00.000Z',
      }),
      makeSubscription({
        _id: 'sub-2',
        name: 'Spotify',
        price: 150,
        renewalDate: '2027-01-20T00:00:00.000Z',
      }),
    ];

    const result = buildOverviewData(
      subscriptions,
      'INR',
      new Date('2027-01-01T00:00:00.000Z'),
    );

    expect(result.activeCount).toBe(2);
    expect(result.all).toHaveLength(2);
    expect(result.upcoming.length).toBeGreaterThan(0);
    expect(result.next?.name).toBe('Netflix');
    expect(result.tiles[0].name).toBe('Netflix');
  });

  it('returns null change when there is no previous spending', () => {
    const result = buildOverviewData(
      [],
      'INR',
      new Date('2027-01-01T00:00:00.000Z'),
    );

    expect(result.change).toBeNull();
    expect(result.monthlyTotal).toBe(0);
    expect(result.activeCount).toBe(0);
    expect(result.next).toBeNull();
  });
});