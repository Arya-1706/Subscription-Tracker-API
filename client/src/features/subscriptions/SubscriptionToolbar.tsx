import { useSearchParams } from 'react-router-dom';

import type { SubscriptionCategory } from '../../types/subscription';

import type { SubscriptionSort } from '../../lib/filterSubs';
import { money } from '../../lib/format';

import { Button } from '../../components/ui/Button';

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

  const status = searchParams.get('status') ?? 'all';
  const category = searchParams.get('category') ?? 'all';
  const sort = searchParams.get('sort') ?? 'renewal';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);

    if (value === 'all' || value === 'renewal') {
      next.delete(key);
    } else {
      next.set(key, value);
    }

    setSearchParams(next);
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
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap gap-2"
          aria-label="Filter by subscription status"
        >
          {statuses.map((option) => (
            <Button
              key={option.value}
              variant={
                validStatus === option.value
                  ? 'primary'
                  : 'outline'
              }
              onClick={() =>
                updateParam('status', option.value)
              }
              aria-pressed={validStatus === option.value}
            >
              {option.label}
            </Button>
          ))}
        </div>

        <div className="text-sm text-muted" aria-live="polite">
          <p>
            Showing {filtered} of {total} subscriptions
          </p>
          <p className="font-medium text-fg">
            {money(summary.monthlyTotal, settings.currency)} / month
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={validCategory}
          onChange={(event) =>
            updateParam('category', event.target.value)
          }
          aria-label="Filter by category"
          className="h-10 rounded-full border border-line bg-surface px-4 text-sm text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
          className="h-10 rounded-full border border-line bg-surface px-4 text-sm text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              Sort: {option.label}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}