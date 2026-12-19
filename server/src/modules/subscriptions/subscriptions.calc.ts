import { utcDay } from '../../core/date';
import { round2 } from '../../core/money';

export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

const UNIT = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' } as const;

const PER_MONTH: Record<Frequency, number> = {
  daily: 365 / 12,
  weekly: 52 / 12,
  monthly: 1,
  yearly: 1 / 12,
};

export interface CalcSub {
  _id: unknown;
  name: string;
  price: number;
  currency: string;
  frequency: Frequency;
  category: string;
  status: 'active' | 'canceled';
  isTrial: boolean;
  startDate: Date;
  renewalDate: Date;
}

/** The n-th charge, always counted from the anchor so month ends never drift. */
const nth = (anchor: Date, f: Frequency, n: number) =>
  utcDay(anchor).add(n, UNIT[f]);

/** First charge strictly after `after`. A charge that happens today is already past. */
export function nextChargeAfter(
  anchor: Date,
  f: Frequency,
  after: Date = new Date(),
): Date {
  const start = utcDay(anchor);
  const limit = utcDay(after);

  if (start.isAfter(limit)) return start.toDate();

  let n = Math.max(0, limit.diff(start, UNIT[f]) - 1);

  while (!nth(anchor, f, n).isAfter(limit)) n++;

  return nth(anchor, f, n).toDate();
}

/** Charges in [from, to). The cap protects the server from absurd ranges. */
export function chargesBetween(
  anchor: Date,
  f: Frequency,
  from: Date,
  to: Date,
  cap = 400,
): Date[] {
  const out: Date[] = [];
  const start = utcDay(anchor);
  const lo = utcDay(from);
  const hi = utcDay(to);

  let n = start.isBefore(lo) ? Math.max(0, lo.diff(start, UNIT[f]) - 1) : 0;

  for (; out.length < cap; n++) {
    const d = nth(anchor, f, n);

    if (!d.isBefore(hi)) break;
    if (!d.isBefore(lo)) out.push(d.toDate());
  }

  return out;
}

/** A trial's first charge is its end date; after that it repeats like any other plan. */
export const chargesOf = (
  s: Pick<CalcSub, 'isTrial' | 'startDate' | 'renewalDate' | 'frequency'>,
  from: Date,
  to: Date,
) =>
  chargesBetween(
    s.isTrial ? s.renewalDate : s.startDate,
    s.frequency,
    from,
    to,
  );

export const monthlyCost = (price: number, f: Frequency) => price * PER_MONTH[f];

export const daysUntil = (date: Date, now: Date = new Date()) =>
  utcDay(date).diff(utcDay(now), 'day');

export function summarize(
  subs: CalcSub[],
  currency: string,
  now: Date = new Date(),
) {
  const mine = subs.filter((s) => s.status === 'active' && s.currency === currency);
  const paying = mine.filter((s) => !s.isTrial);
  const monthly = paying.reduce(
    (t, s) => t + monthlyCost(s.price, s.frequency),
    0,
  );

  const byCategory = new Map<string, number>();

  for (const s of paying) {
    byCategory.set(
      s.category,
      (byCategory.get(s.category) ?? 0) + monthlyCost(s.price, s.frequency),
    );
  }

  const first = utcDay(now).startOf('month');

  const projection = Array.from({ length: 6 }, (_, i) => {
    const from = first.add(i, 'month');
    const to = from.add(1, 'month');

    const total = mine.reduce(
      (t, s) =>
        t + s.price * chargesOf(s, from.toDate(), to.toDate()).length,
      0,
    );

    return { month: from.format('YYYY-MM'), total: round2(total) };
  });

  return {
    currency,
    activeCount: mine.length,
    trialCount: mine.length - paying.length,
    monthlyTotal: round2(monthly),
    yearlyTotal: round2(monthly * 12),
    byCategory: [...byCategory]
      .map(([category, v]) => ({ category, monthly: round2(v) }))
      .sort((a, b) => b.monthly - a.monthly),
    projection,
    otherCurrencyCount: subs.filter(
      (s) => s.status === 'active' && s.currency !== currency,
    ).length,
  };
}

export function budgetStatus(spent: number, budget: number) {
  if (!budget) return { budget: 0, spent, percent: 0, level: 'none' as const };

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
  subs: CalcSub[],
  from: Date,
  to: Date,
): CalendarEvent[] {
  return subs
    .filter((s) => s.status === 'active')
    .flatMap((s) =>
      chargesOf(s, from, to).map((d) => ({
        date: utcDay(d).format('YYYY-MM-DD'),
        subscriptionId: String(s._id),
        name: s.name,
        price: s.price,
        currency: s.currency,
        type:
          s.isTrial && utcDay(d).isSame(utcDay(s.renewalDate))
            ? ('trial-end' as const)
            : ('renewal' as const),
      })),
    )
    .sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
}