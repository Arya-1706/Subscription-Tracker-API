import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Wallet,
} from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/States';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/layout/PageHeader';

import { BudgetDonut } from './BudgetDonut';
import { CategoryBudgetList } from './CategoryBudgetList';

import {
  useDerived,
  useProfile,
  useSubscriptionActions,
} from '../subscriptions/data/hooks';

import { money } from '@/lib/format';

export function BudgetPage() {
  const { settings, isLoading, isError } = useProfile();
  const { summary, budget } = useDerived();
  const { updateProfile } = useSubscriptionActions();

  const [amountDraft, setAmountDraft] = useState<string | null>(null);
  const [error, setError] = useState('');

  const amount = amountDraft ?? String(settings.monthlyBudget || '');

  const saveBudget = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError('');

    const monthlyBudget = Number(amount);

    if (
      amount.trim() !== '' &&
      (!Number.isFinite(monthlyBudget) || monthlyBudget < 0)
    ) {
      setError('Enter a valid budget amount.');
      return;
    }

    try {
      await updateProfile.mutateAsync({
        settings: {
          monthlyBudget,
        },
      });

      setAmountDraft(null);
    } catch {
      setError('Unable to save your budget. Please try again.');
    }
  };

  const removeBudget = async () => {
    setError('');

    try {
      await updateProfile.mutateAsync({
        settings: {
          monthlyBudget: 0,
        },
      });

      setAmountDraft(null);
    } catch {
      setError('Unable to remove your budget. Please try again.');
    }
  };

  const status = {
    none: {
      icon: Info,
      text: 'Set a monthly budget to track your spending.',
      color: 'text-muted',
    },
    ok: {
      icon: CheckCircle2,
      text: `You are at ${budget.percent}% of your budget.`,
      color: 'text-ok',
    },
    warning: {
      icon: AlertCircle,
      text: `You are at ${budget.percent}% of your budget.`,
      color: 'text-warn',
    },
    over: {
      icon: AlertCircle,
      text: `You are over budget by ${money(
        budget.spent - budget.budget,
        summary.currency,
      )}.`,
      color: 'text-danger',
    },
  }[budget.level];

  const StatusIcon = status.icon;

  const pageHeader = (
    <PageHeader
      title="Budget"
      subtitle="Keep your monthly spend under control."
    />
  );

  if (isLoading) {
    return (
      <>
        {pageHeader}

        <div className="grid gap-6 xl:grid-cols-2">
          <Skeleton className="h-[28rem] rounded-2xl" />
          <Skeleton className="h-[28rem] rounded-2xl" />
        </div>
      </>
    );
  }

  if (isError) {
    return (
      <>
        {pageHeader}

        <ErrorState
          title="Couldn't load your budget"
          description="Something went wrong while fetching your budget information. Please try again."
        />
      </>
    );
  }

  return (
    <>
      {pageHeader}

      <div className="space-y-6">
        {/* Budget and donut */}
        <div className="grid items-start gap-6 xl:grid-cols-2">
          <Card className="h-full">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Wallet
                  className="size-5"
                  aria-hidden="true"
                />
              </div>

              <div>
                <h2 className="font-display text-lg font-semibold text-fg">
                  Monthly budget
                </h2>

                <p className="text-sm text-muted">
                  Set your preferred monthly spending limit.
                </p>
              </div>
            </div>

            <form onSubmit={saveBudget} className="mt-6 space-y-3">
              <label
                htmlFor="monthly-budget"
                className="block text-sm font-medium text-fg"
              >
                Budget amount ({summary.currency})
              </label>

              <input
                id="monthly-budget"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(event) => setAmountDraft(event.target.value)}
                placeholder="Enter monthly budget"
                className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg outline-none transition placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ring"
              />

              {error && (
                <p role="alert" className="text-sm text-danger">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  disabled={updateProfile.isPending}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updateProfile.isPending ? 'Saving...' : 'Save budget'}
                </button>

                <button
                  type="button"
                  onClick={removeBudget}
                  disabled={
                    updateProfile.isPending ||
                    settings.monthlyBudget === 0
                  }
                  className="inline-flex h-10 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-medium text-fg transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Remove budget
                </button>
              </div>

              <p className="text-xs text-muted">
                Enter 0 or leave the field empty to have no monthly budget.
              </p>
            </form>

            <div className="mt-7 border-t border-line pt-6">
              <h3 className="font-display text-lg font-semibold text-fg">
                Budget overview
              </h3>

              <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
                <BudgetDonut
                  percent={budget.percent}
                  level={budget.level}
                />

                <div className="w-full space-y-4">
                  <div>
                    <p className="text-sm text-muted">
                      Monthly spending
                    </p>

                    <p className="mt-1 font-display text-2xl font-semibold text-fg">
                      {money(summary.monthlyTotal, summary.currency)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted">
                      Monthly budget
                    </p>

                    <p className="mt-1 text-lg font-semibold text-fg">
                      {budget.budget > 0
                        ? money(budget.budget, summary.currency)
                        : 'Not set'}
                    </p>
                  </div>
                </div>
              </div>

              <div
                className={`mt-5 flex items-start gap-2 rounded-xl bg-surface-2 p-3 text-sm ${status.color}`}
                role="status"
              >
                <StatusIcon
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />

                <p>{status.text}</p>
              </div>
            </div>
          </Card>

          {/* Category breakdown */}
          <CategoryBudgetList
            categories={summary.byCategory}
            budget={budget.budget}
            currency={summary.currency}
          />
        </div>

        {/* Additional information */}
        <Card className="space-y-3">
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 size-4 shrink-0 text-muted"
              aria-hidden="true"
            />

            <p className="text-sm text-muted">
              You get one email a month if you go over your budget.
            </p>
          </div>

          {summary.otherCurrencyCount > 0 && (
            <div className="flex items-start gap-3">
              <Info
                className="mt-0.5 size-4 shrink-0 text-muted"
                aria-hidden="true"
              />

              <p className="text-sm text-muted">
                {summary.otherCurrencyCount} subscriptions in other
                currencies are not included in these totals.
              </p>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}