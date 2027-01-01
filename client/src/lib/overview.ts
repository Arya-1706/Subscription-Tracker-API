import type { Subscription } from '../types/subscription';
import {
  eventsBetween,
  monthlyEquivalentAt,
  summarize,
  topCategories,
  type CalcSub,
} from './calc';
import { utcDay } from './date';
import { daysUntil } from './format';
import { toCalcSubs } from './toCalc';

export interface OverviewData {
  currency: string;
  now: Date;
  monthlyTotal: number;
  yearlyTotal: number;
  change: number | null;
  activeCount: number;
  trialsSoon: number;

  next: {
    name: string;
    price: number;
    currency: string;
    days: number;
  } | null;

  all: CalcSub[];

  categories: {
    category: string;
    monthly: number;
    percent: number;
  }[];

  upcoming: {
    id: string;
    name: string;
    presetKey?: string;
    date: string;
    price: number;
    currency: string;
    trialEnd: boolean;
  }[];

  tiles: {
    id: string;
    name: string;
    presetKey?: string;
  }[];
}

/**
 * Builds all the data required by the Overview page.
 */
export function buildOverviewData(
  subs: Subscription[],
  currency: string,
  now: Date,
): OverviewData {
  const all = toCalcSubs(subs);

  const active = all.filter((s) => s.status === 'active');

  const summary = summarize(active, currency, now);

  const today = utcDay(now);

  const before = monthlyEquivalentAt(
    all,
    currency,
    today.subtract(1, 'month').toDate(),
  );

  const change =
    before > 0
      ? Math.round(((summary.monthlyTotal - before) / before) * 100)
      : null;

  const preset = new Map(subs.map((s) => [s._id, s.presetKey]));

  const events = eventsBetween(
    active,
    today.toDate(),
    today.add(30, 'day').toDate(),
  );

  const first = events[0];

  return {
    currency,
    now,

    monthlyTotal: summary.monthlyTotal,
    yearlyTotal: summary.yearlyTotal,
    change,

    activeCount: summary.activeCount,

    trialsSoon: active.filter(
      (s) => s.isTrial && daysUntil(s.renewalDate, now) <= 3,
    ).length,

    next: first
      ? {
          name: first.name,
          price: first.price,
          currency: first.currency,
          days: daysUntil(first.date, now),
        }
      : null,

    all,

    categories: topCategories(summary.byCategory),

    upcoming: events.slice(0, 4).map((event) => ({
      id: event.subscriptionId + event.date,
      name: event.name,
      presetKey: preset.get(event.subscriptionId),
      date: event.date,
      price: event.price,
      currency: event.currency,
      trialEnd: event.type === 'trial-end',
    })),

    tiles: subs
      .filter((s) => s.status === 'active')
      .sort((a, b) => b.price - a.price)
      .map((s) => ({
        id: s._id,
        name: s.name,
        presetKey: s.presetKey,
      })),
  };
}