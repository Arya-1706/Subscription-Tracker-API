import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { eventsBetween } from '../../lib/calc';
import {
  money,
  todayLocalDay,
} from '@/lib/format';

import type { CalcSub } from '../../lib/calc';

dayjs.extend(utc);

interface UpcomingRenewalsProps {
  subscriptions: CalcSub[];
  currency: string;
}

export default function UpcomingRenewals({
  subscriptions,
  currency,
}: UpcomingRenewalsProps) {
  const today = todayLocalDay();
  const endDate = today.add(30, 'day');

  const events = eventsBetween(
    subscriptions,
    today.toDate(),
    endDate.toDate(),
  ).filter((event) => event.currency === currency);

  return (
    <section>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-fg">
          Upcoming renewals
        </h3>

        <span className="text-xs text-muted">
          Next 30 days
        </span>
      </div>

      {events.length > 0 ? (
        <div className="mt-4 divide-y divide-line">
          {events.map((event) => {
            const eventDate = dayjs.utc(event.date);
            const daysLeft = eventDate.diff(today, 'day');

            const isSoon = daysLeft <= 3;

            return (
              <div
                key={`${event.subscriptionId}-${event.date}`}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-fg">
                    {event.name}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {event.type === 'trial-end'
                      ? 'Free trial ends'
                      : 'Renews'}{' '}
                    · {eventDate.format('D MMM YYYY')}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-medium text-fg">
                    {money(event.price, event.currency)}
                  </p>

                  <p
                    className={`mt-1 text-xs ${
                      isSoon ? 'text-warning' : 'text-muted'
                    }`}
                  >
                    {daysLeft === 0
                      ? 'Today'
                      : daysLeft === 1
                        ? 'Tomorrow'
                        : `In ${daysLeft} days`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted">
          No upcoming renewals in the next 30 days.
        </p>
      )}
    </section>
  );
}