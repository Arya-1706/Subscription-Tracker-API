import {
  CalendarDays,
  Layers,
  Timer,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import { lazy, Suspense, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { BrandLogo } from '@/components/BrandLogo';
import { Donut } from '@/components/Donut';

import {
  Card,
  CardHeader,
  Chip,
  PricePill,
  ViewAll,
} from '@/components/ui/Card';

import { Skeleton } from '@/components/ui/Skeleton';

import { CATEGORY_LABEL } from '@/lib/calc';
import {
  formatDay,
  money,
  relativeDays,
} from '@/lib/format';

import type { OverviewData } from '@/lib/overview';

const TrendChart = lazy(() => import('./TrendChart'));

export interface OverviewLinks {
  calendar: string;
  subscriptions: string;
  trials: string;
}

interface OverviewViewProps {
  data: OverviewData;
  links: OverviewLinks;
  preview?: boolean;
}

function StatCard({
  icon: Icon,
  label,
  foot,
  children,
}: {
  icon: LucideIcon;
  label: string;
  foot?: string;
  children: ReactNode;
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center gap-3 text-sm text-muted">
        <Icon
          className="size-5"
          strokeWidth={1.75}
          aria-hidden
        />
        {label}
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {children}
      </div>

      {foot && (
        <p className="truncate text-xs text-muted">
          {foot}
        </p>
      )}
    </Card>
  );
}

function ChangeChip({ change }: { change: number }) {
  return (
    <Chip>
      <span aria-hidden>
        {change > 0 ? '↑' : '↓'} {Math.abs(change)}%
      </span>

      <span className="sr-only">
        {change > 0 ? 'up' : 'down'} {Math.abs(change)} percent
        from a month ago
      </span>
    </Chip>
  );
}

function TrialsNotice({
  count,
  to,
}: {
  count: number;
  to: string;
}) {
  return (
    <Link
      to={to}
      className="mb-4 flex min-w-0 items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm shadow-card hover:bg-surface-2"
    >
      <Timer
        className="size-5 shrink-0 text-warn"
        aria-hidden
      />

      <span className="flex-1">
        {count === 1
          ? '1 free trial ends'
          : `${count} free trials end`}{' '}
        within 3 days.
      </span>

      <span className="shrink-0 font-medium underline">
        Review
      </span>
    </Link>
  );
}

function CategoryCard({
  data,
}: {
  data: OverviewData;
}) {
  const segments = data.categories.map((category, index) => ({
    value: category.monthly,
    color: `var(--donut-${index + 1})`,
    label:
      CATEGORY_LABEL[category.category] ??
      category.category,
  }));

  return (
    <>
      <CardHeader title="Category breakdown" />

      {segments.length > 0 ? (
        <div className="flex min-w-0 flex-wrap items-center gap-6">
          <Donut
            segments={segments}
            center={money(
              data.monthlyTotal,
              data.currency,
            )}
            sub="/ month"
          />

          <ul className="min-w-40 flex-1 space-y-2.5 text-sm">
            {segments.map((segment, index) => (
              <li
                key={segment.label}
                className="flex items-center gap-2"
              >
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: segment.color }}
                />

                <span className="flex-1">
                  {segment.label}
                </span>

                <span className="tabular-nums text-muted">
                  {data.categories[index]?.percent}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-muted">
          No spending data available yet.
        </p>
      )}
    </>
  );
}

function UpcomingPayments({
  data,
  viewAll,
}: {
  data: OverviewData;
  viewAll: string;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader
        title="Upcoming payments"
        action={<ViewAll to={viewAll} />}
      />

      {data.upcoming.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">
          Nothing due in the next 30 days.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {data.upcoming.map((event) => (
            <li
              key={event.id}
              className="flex min-w-0 items-center gap-3 py-3"
            >
              <BrandLogo
                presetKey={event.presetKey}
                name={event.name}
              />

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  {event.name}
                </p>

                <p className="text-sm text-muted">
                  {formatDay(event.date)}
                  {event.trialEnd && ' · trial ends'}
                </p>
              </div>

              <PricePill>
                {money(event.price, event.currency)}
              </PricePill>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

const MAX_TILES = 8;

function YourSubscriptions({
  data,
  viewAll,
}: {
  data: OverviewData;
  viewAll: string;
}) {
  const shown =
    data.tiles.length > MAX_TILES
      ? data.tiles.slice(0, MAX_TILES - 1)
      : data.tiles;

  const extra = data.tiles.length - shown.length;

  const tile =
    'flex h-20 min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-line bg-tile text-xs hover:bg-surface-2';

  return (
    <Card className="min-w-0">
      <CardHeader
        title="Your subscriptions"
        action={<ViewAll to={viewAll} />}
      />

      <ul className="grid grid-cols-4 gap-3">
        {shown.map((subscription) => (
          <li
            key={subscription.id}
            className="min-w-0"
          >
            <Link
              to={
                viewAll +
                '?q=' +
                encodeURIComponent(subscription.name)
              }
              className={tile}
              title={subscription.name}
            >
              <BrandLogo
                presetKey={subscription.presetKey}
                name={subscription.name}
                size={28}
                bare
              />

              <span className="max-w-full truncate px-1">
                {subscription.name}
              </span>
            </Link>
          </li>
        ))}

        {extra > 0 && (
          <li>
            <Link
              to={viewAll}
              className={`${tile} text-lg font-semibold`}
              aria-label={`${extra} more subscriptions`}
            >
              +{extra}
            </Link>
          </li>
        )}
      </ul>
    </Card>
  );
}

export function OverviewView({
  data,
  links,
  preview = false,
}: OverviewViewProps) {
  const next = data.next;

  return (
    <>
      {data.trialsSoon > 0 && (
        <TrialsNotice
          count={data.trialsSoon}
          to={links.trials}
        />
      )}

      {/* Statistics */}
      <div className="grid min-w-0 gap-4 md:grid-cols-3">
        <StatCard
          icon={Wallet}
          label="Monthly spend"
          foot={`${money(data.yearlyTotal, data.currency)} a year`}
        >
          <span className="num text-3xl">
            {money(data.monthlyTotal, data.currency)}
          </span>

          {data.change !== null && data.change !== 0 && (
            <ChangeChip change={data.change} />
          )}
        </StatCard>

        <StatCard
          icon={Layers}
          label="Active subscriptions"
        >
          <span className="num text-3xl">
            {data.activeCount}
          </span>
        </StatCard>

        <StatCard
          icon={CalendarDays}
          label="Next payment"
          foot={next?.name}
        >
          {next ? (
            <>
              <span className="num text-3xl">
                {money(next.price, next.currency)}
              </span>

              <Chip className="bg-price text-fg">
                {relativeDays(next.days)}
              </Chip>
            </>
          ) : (
            <span className="text-sm text-muted">
              Nothing due in the next 30 days
            </span>
          )}
        </StatCard>
      </div>

      {/* Trend and category breakdown */}
      <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-5">
        <Card className="min-w-0 lg:col-span-3">
          <Suspense
            fallback={<Skeleton className="h-72 rounded-xl" />}
          >
            <TrendChart
              all={data.all}
              currency={data.currency}
              now={data.now}
            />
          </Suspense>
        </Card>

        <Card className="min-w-0 lg:col-span-2">
          <CategoryCard data={data} />
        </Card>
      </div>

      {/* Full dashboard only: upcoming payments and subscription tiles */}
      {!preview && (
        <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-2">
          <UpcomingPayments
            data={data}
            viewAll={links.calendar}
          />

          <YourSubscriptions
            data={data}
            viewAll={links.subscriptions}
          />
        </div>
      )}
    </>
  );
}