import { describe, expect, it } from 'vitest';
import {
  budgetStatus,
  chargesBetween,
  monthlyCost,
  nextChargeAfter,
  summarize,
  type CalcSub,
} from '../src/modules/subscriptions/subscriptions.calc';

const d = (s: string) => new Date(s + 'T00:00:00Z');

const sub = (over: Partial<CalcSub> = {}): CalcSub => ({
  _id: 'x',
  name: 'N',
  price: 100,
  currency: 'INR',
  frequency: 'monthly',
  category: 'music',
  status: 'active',
  isTrial: false,
  startDate: d('2026-01-01'),
  renewalDate: d('2026-05-01'),
  ...over,
});

describe('nextChargeAfter', () => {
  it('keeps month-end plans on the 31st instead of drifting', () => {
    expect(nextChargeAfter(d('2026-01-31'), 'monthly', d('2026-02-10'))).toEqual(
      d('2026-02-28'),
    );
    expect(nextChargeAfter(d('2026-01-31'), 'monthly', d('2026-03-01'))).toEqual(
      d('2026-03-31'),
    );
  });

  it('returns a future start date as is', () => {
    expect(nextChargeAfter(d('2026-05-01'), 'monthly', d('2026-04-01'))).toEqual(
      d('2026-05-01'),
    );
  });

  it('treats a charge that happens today as already paid', () => {
    expect(nextChargeAfter(d('2026-04-01'), 'monthly', d('2026-04-01'))).toEqual(
      d('2026-05-01'),
    );
  });

  it('is fast for a daily plan that started years ago', () => {
    expect(nextChargeAfter(d('2000-01-01'), 'daily', d('2026-04-01'))).toEqual(
      d('2026-04-02'),
    );
  });
});

describe('chargesBetween', () => {
  it('finds every weekly charge in a month', () => {
    expect(
      chargesBetween(d('2026-01-01'), 'weekly', d('2026-03-01'), d('2026-04-01')),
    ).toHaveLength(4);
  });

  it('puts a yearly charge only in its own month', () => {
    expect(
      chargesBetween(d('2024-06-15'), 'yearly', d('2026-06-01'), d('2026-07-01')),
    ).toEqual([d('2026-06-15')]);

    expect(
      chargesBetween(d('2024-06-15'), 'yearly', d('2026-07-01'), d('2026-08-01')),
    ).toEqual([]);
  });
});

describe('money', () => {
  it('converts to a monthly cost', () => {
    expect(monthlyCost(1200, 'yearly')).toBe(100);
    expect(Math.round(monthlyCost(100, 'weekly') * 100) / 100).toBe(433.33);
  });

  it('leaves trials and other currencies out of the totals', () => {
    const s = summarize(
      [sub(), sub({ isTrial: true }), sub({ currency: 'USD' })],
      'INR',
      d('2026-04-15'),
    );

    expect(s.monthlyTotal).toBe(100);
    expect(s.trialCount).toBe(1);
    expect(s.otherCurrencyCount).toBe(1);
  });

  it('classifies the budget', () => {
    expect(budgetStatus(50, 0).level).toBe('none');
    expect(budgetStatus(80, 100).level).toBe('warning');
    expect(budgetStatus(101, 100).level).toBe('over');
  });
});