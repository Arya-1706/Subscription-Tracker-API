import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import {
  eventsBetween,
} from '../../lib/calc';

import {
  todayLocalDay,
} from '../../lib/format';

import type {
  CalcSub,
  CalendarEvent,
} from '../../lib/calc';

dayjs.extend(utc);

interface MiniCalendarProps {
  subscriptions: CalcSub[];
  currency: string;
}

export default function MiniCalendar({
  subscriptions,
  currency,
}: MiniCalendarProps) {
  const today = todayLocalDay();

  const [visibleMonth, setVisibleMonth] = useState(
    () => today.startOf('month'),
  );

  const [selectedDate, setSelectedDate] = useState(
    () => today.format('YYYY-MM-DD'),
  );

  const events = useMemo(() => {
    const start = visibleMonth.startOf('month');
    const end = start.add(1, 'month');

    return eventsBetween(
      subscriptions,
      start.toDate(),
      end.toDate(),
    ).filter((event) => event.currency === currency);
  }, [subscriptions, currency, visibleMonth]);

  const eventsByDate = useMemo(() => {
    const grouped = new Map<string, CalendarEvent[]>();

    events.forEach((event) => {
      const existing = grouped.get(event.date) ?? [];
      grouped.set(event.date, [...existing, event]);
    });

    return grouped;
  }, [events]);

  const firstDay = visibleMonth.startOf('month');
  const startOffset = (firstDay.day() + 6) % 7;

  const daysInMonth = visibleMonth.daysInMonth();

  const calendarDays = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  while (calendarDays.length % 7 !== 0) {
    calendarDays.push(null);
  }

  const selectedEvents = eventsByDate.get(selectedDate) ?? [];

  const goToPreviousMonth = () => {
    setVisibleMonth((current) =>
      current.subtract(1, 'month'),
    );
    setSelectedDate('');
  };

  const goToNextMonth = () => {
    setVisibleMonth((current) =>
      current.add(1, 'month'),
    );
    setSelectedDate('');
  };

  return (
    <section>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-fg">
          Calendar
        </h3>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-fg">
            {visibleMonth.format('MMMM YYYY')}
          </span>

          <button
            type="button"
            onClick={goToPreviousMonth}
            aria-label="Previous month"
            className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={goToNextMonth}
            aria-label="Next month"
            className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(
          (day, index) => (
            <span
              key={`${day}-${index}`}
              className="py-2 text-xs font-medium text-muted"
            >
              {day}
            </span>
          ),
        )}

        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} />;
          }

          const date = visibleMonth.date(day);
          const dateKey = date.format('YYYY-MM-DD');

          const dayEvents = eventsByDate.get(dateKey) ?? [];

          const isToday = date.isSame(today, 'day');
          const isSelected = selectedDate === dateKey;

          const hasRenewal = dayEvents.some(
            (event) => event.type === 'renewal',
          );

          const hasTrialEnd = dayEvents.some(
            (event) => event.type === 'trial-end',
          );

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => setSelectedDate(dateKey)}
              aria-label={`${date.format('D MMMM YYYY')}, ${dayEvents.length} events`}
              aria-pressed={isSelected}
              className={`relative flex h-10 flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                isSelected
                  ? 'bg-brand text-white'
                  : isToday
                    ? 'border border-brand text-brand'
                    : 'text-fg hover:bg-surface-2'
              }`}
            >
              {day}

              {dayEvents.length > 0 && (
                <span className="absolute bottom-1 flex gap-0.5">
                  {hasRenewal && (
                    <span
                      className={`size-1 rounded-full ${
                        isSelected
                          ? 'bg-white'
                          : 'bg-chart-2'
                      }`}
                    />
                  )}

                  {hasTrialEnd && (
                    <span
                      className={`size-1 rounded-full ${
                        isSelected
                          ? 'bg-white'
                          : 'bg-warning'
                      }`}
                    />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-chart-2" />
          Renewals
        </span>

        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-warning" />
          Trial endings
        </span>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <p className="text-sm font-semibold text-fg">
          {selectedDate
            ? dayjs.utc(selectedDate).format('D MMMM YYYY')
            : 'Select a date'}
        </p>

        {selectedEvents.length > 0 ? (
          <div className="mt-3 space-y-3">
            {selectedEvents.map((event) => (
              <div
                key={`${event.subscriptionId}-${event.date}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-medium text-fg">
                    {event.name}
                  </p>

                  <p className="text-xs text-muted">
                    {event.type === 'trial-end'
                      ? 'Free trial ends'
                      : 'Subscription renewal'}
                  </p>
                </div>

                <span className="shrink-0 font-medium text-fg">
                  {event.price.toLocaleString()} {event.currency}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted">
            No renewals or trial endings on this date.
          </p>
        )}
      </div>
    </section>
  );
}