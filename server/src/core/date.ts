import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

export { dayjs };

export const utcDay = (d: Date | string | dayjs.Dayjs = new Date()) =>
  dayjs.utc(d).startOf('day');