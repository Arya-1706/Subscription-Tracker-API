import { useMemo } from 'react';

import { useMode } from '@/app/mode';

import { BrandLogo } from '@/components/BrandLogo';

import { PageHeader } from '@/components/layout/PageHeader';

import {
  EmptyState,
  ErrorState,
} from '@/components/ui/States';

import { Skeleton } from '@/components/ui/Skeleton';

import { useAddSubscription } from '@/features/subscriptions/AddSubscriptionProvider';

import {
  useProfile,
  useSubscriptions,
} from '@/features/subscriptions/data/hooks';

import { todayLocalDay } from '@/lib/format';
import { buildOverviewData } from '@/lib/overview';
import { PRESETS } from '@/lib/presets';

import { OverviewView } from './OverviewView';

const SUBTITLE =
  'Track and manage your recurring expenses.';

function OverviewSkeleton() {
  return (
    <>
      <PageHeader
        title="Overview"
        subtitle={SUBTITLE}
      />

      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <Skeleton
            key={index}
            className="h-32 rounded-2xl"
          />
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Skeleton className="h-80 rounded-2xl lg:col-span-3" />
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </>
  );
}

function OverviewEmpty() {
  const { openAdd } = useAddSubscription();

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle={SUBTITLE}
      />

      <EmptyState
        title="Add your first subscription"
        description="Pick a service to start. You will see your monthly spend, what renews next, and where the money goes."
        action={
          <ul className="flex max-w-xl flex-wrap justify-center gap-2">
            {PRESETS.slice(0, 8).map((preset) => (
              <li key={preset.key}>
                <button
                  type="button"
                  onClick={() => openAdd(preset)}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-tile px-3 text-sm hover:bg-surface-2"
                >
                  <BrandLogo
                    presetKey={preset.key}
                    name={preset.name}
                    size={24}
                  />
                  {preset.name}
                </button>
              </li>
            ))}
          </ul>
        }
      />
    </>
  );
}

export function DashboardPage() {
  const { base } = useMode();

  const subs = useSubscriptions();

  const { settings } = useProfile();

  const today = todayLocalDay().format('YYYY-MM-DD');

  const now = useMemo(
    () => new Date(`${today}T00:00:00Z`),
    [today],
  );

  const data = useMemo(
    () =>
      subs.data
        ? buildOverviewData(
            subs.data,
            settings.currency,
            now,
          )
        : null,
    [subs.data, settings.currency, now],
  );

  if (subs.isPending) {
    return <OverviewSkeleton />;
  }

  if (subs.isError || !data) {
    return (
      <>
        <PageHeader
          title="Overview"
          subtitle={SUBTITLE}
        />

        <ErrorState
          onRetry={() => void subs.refetch()}
        />
      </>
    );
  }

  if (!subs.data.some((subscription) => subscription.status === 'active')) {
    return <OverviewEmpty />;
  }

  return (
    <>
      <title>Overview | Subscription Tracker</title>

      <PageHeader
        title="Overview"
        subtitle={SUBTITLE}
      />

      <OverviewView
        data={data}
        links={{
          calendar: `${base}/calendar`,
          subscriptions: `${base}/subscriptions`,
          trials: `${base}/trials`,
        }}
      />
    </>
  );
}