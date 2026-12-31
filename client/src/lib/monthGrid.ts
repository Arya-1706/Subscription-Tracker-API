import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

/**
 * Generates a 42-day calendar grid (six weeks).
 * The week starts on Monday.
 *
 * @param month - Month in YYYY-MM format.
 */
export function monthGrid(month: string) {
  const first = dayjs.utc(`${month}-01`);
  const offset = (first.day() + 6) % 7;
  const start = first.subtract(offset, 'day');

  return Array.from({ length: 42 }, (_, i) =>
    start.add(i, 'day'),
  );
}