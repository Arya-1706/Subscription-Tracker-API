import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

/**
 * Returns a date at UTC midnight.
 * Used for consistent date-only calculations.
 */
export const utcDay = (date: Date | string) =>
  dayjs.utc(date).startOf('day');