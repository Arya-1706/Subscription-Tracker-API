import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';

import { PageHeader } from '../../components/layout/PageHeader';
import { ErrorState } from '../../components/ui/States';
import { Skeleton } from '../../components/ui/Skeleton';

import { useSubscriptions } from '../subscriptions/data/hooks';
import { eventsBetween } from '../../lib/calc';
import { monthGrid } from '../../lib/monthGrid';
import { money, todayLocalDay } from '../../lib/format';
import { toCalcSubs } from '../../lib/toCalc';

import type { CalendarEvent } from '../../lib/calc';

dayjs.extend(utc);

const WEEKDAYS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

function getValidMonth(value: string | null) {
  if (
    value &&
    /^\d{4}-\d{2}$/.test(value) &&
    dayjs.utc(`${value}-01`).isValid()
  ) {
    return value;
  }

  return todayLocalDay().format('YYYY-MM');
}

export function CalendarPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const today = todayLocalDay();
  const month = getValidMonth(searchParams.get('month'));

  const [selectedDate, setSelectedDate] = useState(
    today.format('YYYY-MM-DD'),
  );

  const {
    data: subscriptions = [],
    isLoading,
    isError,
    refetch,
  } = useSubscriptions();

  const dates = useMemo(
    () => monthGrid(month),
    [month],
  );

  const events = useMemo(() => {
    const active = toCalcSubs(
      subscriptions.filter((subscription) => subscription.status === 'active'),
    );

    const start = dates[0].toDate();
    const end = dates[41].add(1, 'day').toDate();

    return eventsBetween(active, start, end);
  }, [subscriptions, dates]);

  const eventsByDate = useMemo(() => {
    const grouped = new Map<string, CalendarEvent[]>();

    for (const event of events) {
      const existing = grouped.get(event.date) ?? [];
      existing.push(event);
      grouped.set(event.date, existing);
    }

    return grouped;
  }, [events]);

  const selectedEvents = eventsByDate.get(selectedDate) ?? [];

  const monthTitle = dayjs
    .utc(`${month}-01`)
    .format('MMMM YYYY');

  const changeMonth = (amount: number) => {
    const nextMonth = dayjs
      .utc(`${month}-01`)
      .add(amount, 'month')
      .format('YYYY-MM');

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('month', nextMonth);
      return next;
    });

    setSelectedDate(`${nextMonth}-01`);
  };

  const goToToday = () => {
    const currentMonth = today.format('YYYY-MM');

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('month', currentMonth);
      return next;
    });

    setSelectedDate(today.format('YYYY-MM-DD'));
  };

  const isToday = (date: dayjs.Dayjs) =>
    date.isSame(today, 'day');

  const pageHeader = (
    <PageHeader
      title="Calendar"
      subtitle="See what renews, and when."
    />
  );

  if (isLoading) {
    return (
      <>
        {pageHeader}

        <section className="space-y-6">
          <Skeleton className="h-[30rem] rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </section>
      </>
    );
  }

  if (isError) {
    return (
      <>
        {pageHeader}

        <ErrorState
          title="Couldn't load your calendar"
          description="Something went wrong while fetching your subscription events. Please try again."
          onRetry={() => void refetch()}
        />
      </>
    );
  }

  return (
    <>
      {pageHeader}

      <div className="space-y-6">
        {/* Calendar */}
        <section className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-6">
          {/* Month navigation */}
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2
              className="truncate font-display text-xl font-semibold text-fg sm:text-2xl"
              aria-live="polite"
            >
              {monthTitle}
            </h2>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={goToToday}
                className="rounded-full px-3 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Today
              </button>

              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Weekday headings */}
          <div className="grid grid-cols-7">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="pb-3 text-center text-xs font-medium text-muted sm:text-sm"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {dates.map((date) => {
              const dateKey = date.format('YYYY-MM-DD');
              const dayEvents = eventsByDate.get(dateKey) ?? [];

              const renewals = dayEvents.filter(
                (event) => event.type === 'renewal',
              ).length;

              const trials = dayEvents.filter(
                (event) => event.type === 'trial-end',
              ).length;

              const isCurrentMonth =
                date.format('YYYY-MM') === month;

              const selected = dateKey === selectedDate;
              const currentDay = isToday(date);

              const eventDescription = [
                renewals > 0 ? `${renewals} renewals` : '',
                trials > 0 ? `${trials} trial endings` : '',
              ]
                .filter(Boolean)
                .join(', ');

              const ariaLabel = [
                date.format('D MMMM YYYY'),
                eventDescription,
              ]
                .filter(Boolean)
                .join(', ');

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDate(dateKey)}
                  aria-label={ariaLabel}
                  aria-pressed={selected}
                  aria-current={currentDay ? 'date' : undefined}
                  className={[
                    'flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-xl py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-20',
                    isCurrentMonth
                      ? 'text-fg'
                      : 'text-muted opacity-40',
                    selected
                      ? 'bg-pill text-fg ring-2 ring-primary'
                      : 'hover:bg-surface-2',
                    currentDay && !selected
                      ? 'ring-1 ring-primary'
                      : '',
                  ].join(' ')}
                >
                  <span className="text-sm font-medium tabular-nums">
                    {date.format('D')}
                  </span>

                  <span
                    className="flex min-h-2 items-center gap-1"
                    aria-hidden="true"
                  >
                    {renewals > 0 && (
                      <span className="size-1.5 rounded-full bg-primary" />
                    )}

                    {trials > 0 && (
                      <span className="size-1.5 rounded-full bg-warning" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4">
            <div className="flex items-center gap-2 text-xs text-muted">
              <span
                className="size-2 rounded-full bg-primary"
                aria-hidden="true"
              />
              Renewals
            </div>

            <div className="flex items-center gap-2 text-xs text-muted">
              <span
                className="size-2 rounded-full bg-warning"
                aria-hidden="true"
              />
              Trial endings
            </div>

            <div className="flex items-center gap-2 text-xs text-muted">
              <span
                className="size-2 rounded-full ring-1 ring-primary"
                aria-hidden="true"
              />
              Today
            </div>
          </div>
        </section>

        {/* Selected day details */}
        <section className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-6">
          <div className="mb-5">
            <h2 className="font-display text-xl font-semibold text-fg">
              {dayjs
                .utc(selectedDate)
                .format('dddd, D MMMM YYYY')}
            </h2>

            <p className="mt-1 text-sm text-muted">
              {selectedEvents.length === 0
                ? 'No scheduled events for this day.'
                : `${selectedEvents.length} scheduled event${selectedEvents.length === 1 ? '' : 's'}`}
            </p>
          </div>

          {selectedEvents.length > 0 ? (
            <div className="space-y-3">
              {selectedEvents.map((event) => {
                const isTrial = event.type === 'trial-end';

                return (
                  <article
                    key={`${event.subscriptionId}-${event.date}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface-2 p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={[
                          'flex size-10 shrink-0 items-center justify-center rounded-xl',
                          isTrial
                            ? 'bg-warning/10 text-warning'
                            : 'bg-primary/10 text-primary',
                        ].join(' ')}
                      >
                        {isTrial ? (
                          <Clock
                            className="size-5"
                            aria-hidden="true"
                          />
                        ) : (
                          <CalendarDays
                            className="size-5"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-medium text-fg">
                          {event.name}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                          {isTrial
                            ? 'Trial ending'
                            : 'Subscription renewal'}
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-fg">
                      {money(event.price, event.currency)}
                    </p>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-surface-2 px-6 py-8 text-center">
              <CalendarDays
                className="mx-auto size-8 text-muted"
                aria-hidden="true"
              />

              <p className="mt-3 font-medium text-fg">
                Nothing scheduled
              </p>

              <p className="mt-1 text-sm text-muted">
                There are no renewals or trial endings on this date.
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}