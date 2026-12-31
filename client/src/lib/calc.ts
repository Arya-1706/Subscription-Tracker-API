import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { todayLocalDay } from './format';

import type { SubscriptionFrequency } from '../types/subscription';

dayjs.extend(utc);

export type Frequency = SubscriptionFrequency;

const UNIT = {
  daily: 'day',
  weekly: 'week',
  monthly: 'month',
  yearly: 'year',
} as const;

const PER_MONTH: Record<Frequency, number> = {
  daily: 365 / 12,
  weekly: 52 / 12,
  monthly: 1,
  yearly: 1 / 12,
};

const utcDay = (date: Date | string) => dayjs.utc(date).startOf('day');

const round2 = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export interface CalcSub {
  _id: unknown;
  name: string;
  price: number;
  currency: string;
  frequency: Frequency;
  category: string;
  status: 'active' | 'canceled' | 'paused';
  isTrial: boolean;
  startDate: Date;
  renewalDate: Date;
}

const nth = (anchor: Date, frequency: Frequency, n: number) =>
  utcDay(anchor).add(n, UNIT[frequency]);

/**
 * First charge strictly after `after`.
 * A charge happening today is already past.
 */
export function nextChargeAfter(
  anchor: Date,
  frequency: Frequency,
  after: Date = todayLocalDay().toDate(),
): Date {
  const start = utcDay(anchor);
  const limit = utcDay(after);

  if (start.isAfter(limit)) return start.toDate();

  let n = Math.max(
    0,
    limit.diff(start, UNIT[frequency]) - 1,
  );

  while (!nth(anchor, frequency, n).isAfter(limit)) {
    n++;
  }

  return nth(anchor, frequency, n).toDate();
}

/**
 * Charges occurring in [from, to).
 * The cap protects against unnecessarily large ranges.
 */
export function chargesBetween(
  anchor: Date,
  frequency: Frequency,
  from: Date,
  to: Date,
  cap = 400,
): Date[] {
  const out: Date[] = [];

  const start = utcDay(anchor);
  const lower = utcDay(from);
  const upper = utcDay(to);

  let n = start.isBefore(lower)
    ? Math.max(0, lower.diff(start, UNIT[frequency]) - 1)
    : 0;

  for (; out.length < cap; n++) {
    const date = nth(anchor, frequency, n);

    if (!date.isBefore(upper)) break;

    if (!date.isBefore(lower)) {
      out.push(date.toDate());
    }
  }

  return out;
}

/**
 * A trial's first charge is its renewal date.
 * After that, normal recurring billing applies.
 */
export const chargesOf = (
  subscription: Pick<
    CalcSub,
    'isTrial' | 'startDate' | 'renewalDate' | 'frequency'
  >,
  from: Date,
  to: Date,
) =>
  chargesBetween(
    subscription.isTrial
      ? subscription.renewalDate
      : subscription.startDate,
    subscription.frequency,
    from,
    to,
  );

export const monthlyCost = (
  price: number,
  frequency: Frequency,
) => price * PER_MONTH[frequency];

export const daysUntilDate = (
  date: Date,
  now: Date = todayLocalDay().toDate(),
) => utcDay(date).diff(utcDay(now), 'day');

export function summarize(
  subscriptions: CalcSub[],
  currency: string,
  now: Date = todayLocalDay().toDate(),
) {
  const mine = subscriptions.filter(
    (s) => s.status === 'active' && s.currency === currency,
  );

  const paying = mine.filter((s) => !s.isTrial);

  const monthly = paying.reduce(
    (total, s) =>
      total + monthlyCost(s.price, s.frequency),
    0,
  );

  const byCategory = new Map<string, number>();

  for (const subscription of paying) {
    byCategory.set(
      subscription.category,
      (byCategory.get(subscription.category) ?? 0) +
        monthlyCost(subscription.price, subscription.frequency),
    );
  }

  const first = utcDay(now).startOf('month');

  const projection = Array.from({ length: 6 }, (_, i) => {
    const from = first.add(i, 'month');
    const to = from.add(1, 'month');

    const total = mine.reduce(
      (sum, subscription) =>
        sum +
        subscription.price *
          chargesOf(
            subscription,
            from.toDate(),
            to.toDate(),
          ).length,
      0,
    );

    return {
      month: from.format('YYYY-MM'),
      total: round2(total),
    };
  });

  return {
    currency,
    activeCount: mine.length,
    trialCount: mine.length - paying.length,
    monthlyTotal: round2(monthly),
    yearlyTotal: round2(monthly * 12),

    byCategory: [...byCategory]
      .map(([category, value]) => ({
        category,
        monthly: round2(value),
      }))
      .sort((a, b) => b.monthly - a.monthly),

    projection,

    otherCurrencyCount: subscriptions.filter(
      (s) =>
        s.status === 'active' && s.currency !== currency,
    ).length,
  };
}

export function budgetStatus(spent: number, budget: number) {
  if (!budget) {
    return {
      budget: 0,
      spent,
      percent: 0,
      level: 'none' as const,
    };
  }

  const percent = Math.round((spent / budget) * 100);

  return {
    budget,
    spent,
    percent,
    level:
      percent > 100
        ? ('over' as const)
        : percent >= 80
          ? ('warning' as const)
          : ('ok' as const),
  };
}

export interface CalendarEvent {
  date: string;
  subscriptionId: string;
  name: string;
  price: number;
  currency: string;
  type: 'renewal' | 'trial-end';
}

export function eventsBetween(
  subscriptions: CalcSub[],
  from: Date,
  to: Date,
): CalendarEvent[] {
  return subscriptions
    .filter((s) => s.status === 'active')
    .flatMap((subscription) =>
      chargesOf(subscription, from, to).map((date) => ({
        date: utcDay(date).format('YYYY-MM-DD'),
        subscriptionId: String(subscription._id),
        name: subscription.name,
        price: subscription.price,
        currency: subscription.currency,
        type:
          subscription.isTrial &&
          utcDay(date).isSame(utcDay(subscription.renewalDate))
            ? ('trial-end' as const)
            : ('renewal' as const),
      })),
    )
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        a.name.localeCompare(b.name),
    );
}