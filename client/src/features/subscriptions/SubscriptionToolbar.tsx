import { Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import type { SubscriptionCategory } from '../../types/subscription';
import type { SubscriptionSort } from '../../lib/filterSubs';
import { money } from '../../lib/format';

import { useDerived, useProfile } from './data/hooks';

interface SubscriptionToolbarProps {
  total: number;
  filtered: number;
}

const statuses = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Canceled', value: 'canceled' },
] as const;

const categories: {
  label: string;
  value: SubscriptionCategory | 'all';
}[] = [
  { label: 'All categories', value: 'all' },
  { label: 'Entertainment', value: 'entertainment' },
  { label: 'Productivity', value: 'productivity' },
  { label: 'Education', value: 'education' },
  { label: 'Health', value: 'health' },
  { label: 'Other', value: 'other' },
];

const sortOptions: {
  label: string;
  value: SubscriptionSort;
}[] = [
  { label: 'Upcoming renewal', value: 'renewal' },
  { label: 'Highest price', value: 'price-desc' },
  { label: 'Name (A–Z)', value: 'name' },
];

export function SubscriptionToolbar({
  total,
  filtered,
}: SubscriptionToolbarProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const { summary } = useDerived();
  const { settings } = useProfile();

  const query = searchParams.get('q') ?? '';
  const status = searchParams.get('status') ?? 'all';
  const category = searchParams.get('category') ?? 'all';
  const sort = searchParams.get('sort') ?? 'renewal';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);

    if (
      value === 'all' ||
      (key === 'sort' && value === 'renewal') ||
      (key === 'q' && !value.trim())
    ) {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    setSearchParams(next, { replace: key === 'q' });
  };

  const validStatus = statuses.some(
    (option) => option.value === status,
  )
    ? status
    : 'all';

  const validCategory = categories.some(
    (option) => option.value === category,
  )
    ? category
    : 'all';

  const validSort = sortOptions.some(
    (option) => option.value === sort,
  )
    ? sort
    : 'renewal';

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
      <div className="flex flex-col gap-4">
        {/* Search and subscription summary */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="search"
              value={query}
              onChange={(event) =>
                updateParam('q', event.target.value)
              }
              placeholder="Search subscriptions..."
              aria-label="Search subscriptions"
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 pl-10 pr-10 text-sm text-fg outline-none transition-colors placeholder:text-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
            />

            {query && (
              <button
                type="button"
                onClick={() => updateParam('q', '')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="text-sm lg:text-right">
            <p className="text-muted" aria-live="polite">
              Showing {filtered} of {total} subscriptions
            </p>

            <p className="mt-0.5 font-semibold text-fg">
              {money(summary.monthlyTotal, settings.currency)}
              <span className="ml-1 text-xs font-normal text-muted">
                / month
              </span>
            </p>
          </div>
        </div>

        <div className="h-px bg-line" />

        {/* Status filters and sorting */}
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div
            className="inline-flex w-fit max-w-full rounded-full border border-line bg-surface p-1"
            role="group"
            aria-label="Filter by subscription status"
          >
            {statuses.map((option) => {
              const selected = validStatus === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    updateParam('status', option.value)
                  }
                  aria-pressed={selected}
                  className={[
                    'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    selected
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-muted hover:bg-surface-2 hover:text-fg',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={validCategory}
              onChange={(event) =>
                updateParam('category', event.target.value)
              }
              aria-label="Filter by category"
              className="h-11 min-w-0 rounded-xl border border-line bg-surface px-3 text-sm text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {categories.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={validSort}
              onChange={(event) =>
                updateParam('sort', event.target.value)
              }
              aria-label="Sort subscriptions"
              className="h-11 min-w-0 rounded-xl border border-line bg-surface px-3 text-sm text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  Sort: {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}