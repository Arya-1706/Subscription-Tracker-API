import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

/**
 * Returns today's local calendar date, represented at UTC midnight.
 * This avoids timezone shifts when doing date-only calculations.
 */
export const todayLocalDay = () =>
  dayjs.utc(new Date().toLocaleDateString('en-CA'));

export const money = (amount: number, currency = 'INR') =>
  new Intl.NumberFormat(
    currency === 'INR' ? 'en-IN' : undefined,
    {
      style: 'currency',
      currency,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    },
  ).format(amount);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export const daysUntil = (
  iso: string | Date,
  now: Date = todayLocalDay().toDate(),
) =>
  dayjs.utc(iso).startOf('day')
    .diff(dayjs.utc(now).startOf('day'), 'day');

export const relativeDays = (days: number) =>
  days === 0
    ? 'today'
    : days === 1
      ? 'tomorrow'
      : days === -1
        ? 'yesterday'
        : days > 0
          ? `in ${days} days`
          : `${-days} days ago`;

export const toDateInput = (iso: string) => iso.slice(0, 10);

/**
 * "2 January": a stored calendar day, read as UTC.
 */
export const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });