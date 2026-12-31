import { lazy, Suspense } from 'react';

import {
  useDerived,
  useProfile,
  useSubscriptions,
} from '../subscriptions/data/hooks';

import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';

import BudgetRing from './BudgetRing';
import MiniCalendar from './MiniCalendar';
import UpcomingRenewals from './UpcomingRenewals';
import ProfileSummary from './ProfileSummary';

import { formatDate, money } from '../../lib/format';

const CategoryChart = lazy(() => import('./CategoryChart'));
const ProjectionChart = lazy(() => import('./ProjectionChart'));

export function DashboardPage() {
  const {
    user,
    isLoading: profileLoading,
    isError: profileError,
  } = useProfile();

  const {
    data: subscriptions = [],
    isLoading: subscriptionsLoading,
    isError: subscriptionsError,
    refetch,
  } = useSubscriptions();

  const {
    active,
    summary,
    budget,
    trials,
  } = useDerived();

  const isLoading = profileLoading || subscriptionsLoading;
  const isError = profileError || subscriptionsError;

  if (isLoading) {
    return (
      <section className="space-y-6" aria-label="Dashboard loading">
        <Skeleton className="h-24 rounded-2xl" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="rounded-2xl border border-danger/30 bg-surface p-6">
        <h2 className="font-semibold text-fg">
          Couldn't load your dashboard
        </h2>

        <p className="mt-2 text-sm text-muted">
          Something went wrong while loading your account or subscriptions.
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-full bg-brand px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Retry
        </button>
      </section>
    );
  }

  const upcomingTrials = trials.slice(0, 3);

  return (
    <section className="space-y-6">
      {/* Greeting and profile */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-fg">
            Hello, {user?.name ?? 'there'}!
          </h2>

          <p className="mt-1 text-sm text-muted">
            Here's an overview of your subscriptions.
          </p>
        </div>

        <Card>
          <ProfileSummary
            name={user?.name}
            email={user?.email}
          />
        </Card>
      </div>

      {/* Overview statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <p className="text-sm text-muted">
            Active subscriptions
          </p>

          <p className="mt-3 text-3xl font-bold text-fg">
            {summary.activeCount}
          </p>
        </Card>

        <Card>
          <p className="text-sm text-muted">
            Monthly spending
          </p>

          <p className="mt-3 text-3xl font-bold text-fg">
            {money(summary.monthlyTotal, summary.currency)}
          </p>
        </Card>

        <Card>
          <p className="text-sm text-muted">
            Yearly spending
          </p>

          <p className="mt-3 text-3xl font-bold text-fg">
            {money(summary.yearlyTotal, summary.currency)}
          </p>
        </Card>

        <Card>
          <p className="text-sm text-muted">
            Active free trials
          </p>

          <p className="mt-3 text-3xl font-bold text-fg">
            {summary.trialCount}
          </p>

          <p className="mt-1 text-xs text-muted">
            {upcomingTrials.length} upcoming
          </p>
        </Card>
      </div>

      {/* Spending projection */}
      <Card>
        <Suspense
          fallback={<Skeleton className="h-72 rounded-xl" />}
        >
          <ProjectionChart
            data={summary.projection}
            currency={summary.currency}
          />
        </Suspense>
      </Card>

      {/* Category spending and budget */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Suspense
            fallback={<Skeleton className="h-72 rounded-xl" />}
          >
            <CategoryChart
              data={summary.byCategory}
              currency={summary.currency}
            />
          </Suspense>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold text-fg">
            Monthly budget
          </h3>

          <BudgetRing
            spent={budget.spent}
            budget={budget.budget}
            percent={budget.percent}
            level={budget.level}
            currency={summary.currency}
          />
        </Card>
      </div>

      {/* Trials and calendar */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="font-semibold text-fg">
            Free trials ending soon
          </h3>

          {upcomingTrials.length > 0 ? (
            <div className="mt-4 divide-y divide-line">
              {upcomingTrials.map(({ sub, daysLeft }) => (
                <div
                  key={String(sub._id)}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-fg">
                      {sub.name}
                    </p>

                    <p className="text-sm text-muted">
                      {formatDate(sub.renewalDate.toLocaleDateString())}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-medium text-fg">
                    {daysLeft === 0
                      ? 'Ends today'
                      : daysLeft === 1
                        ? 'Ends tomorrow'
                        : daysLeft < 0
                          ? 'Ended'
                          : `${daysLeft} days left`}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">
              No active free trials.
            </p>
          )}
        </Card>

        <Card>
          <MiniCalendar
            subscriptions={active}
            currency={summary.currency}
          />
        </Card>
      </div>

      {/* Upcoming renewals */}
      <Card>
        <UpcomingRenewals
          subscriptions={active}
          currency={summary.currency}
        />
      </Card>

      <p className="sr-only">
        {subscriptions.length} subscriptions loaded.
      </p>
    </section>
  );
}