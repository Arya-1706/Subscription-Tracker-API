import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Wallet,
} from 'lucide-react';

import { Card } from '@/components/ui/Card';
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
    },
    ok: {
      icon: CheckCircle2,
      text: `You are at ${budget.percent}% of your budget.`,
    },
    warning: {
      icon: AlertCircle,
      text: `You are at ${budget.percent}% of your budget.`,
    },
    over: {
      icon: AlertCircle,
      text: `You are over budget by ${money(
        budget.spent - budget.budget,
        summary.currency,
      )}.`,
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
        <p className="text-sm text-muted">Loading your budget...</p>
      </>
    );
  }

  if (isError) {
    return (
      <>
        {pageHeader}
        <Card>
          <p className="text-sm text-danger">
            Couldn't load your budget. Please try again.
          </p>
        </Card>
      </>
    );
  }

  return (
    <>
      {pageHeader}

      <div className="space-y-6">
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-surface-2">
              <Wallet
                className="size-5 text-primary"
                aria-hidden="true"
              />
            </div>

            <div>
              <h3 className="font-semibold text-fg">
                Monthly budget
              </h3>
              <p className="text-sm text-muted">
                Set your preferred monthly spending limit.
              </p>
            </div>
          </div>

          <form onSubmit={saveBudget} className="mt-5 space-y-3">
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
              className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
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
                className="rounded-xl border border-line px-5 py-2.5 text-sm font-medium text-fg transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Remove budget
              </button>
            </div>

            <p className="text-xs text-muted">
              Enter 0 or leave the field empty to have no monthly budget.
            </p>
          </form>
        </Card>

        <Card>
          <div>
            <h3 className="font-semibold text-fg">
              Budget overview
            </h3>
            <p className="mt-1 text-sm text-muted">
              Your monthly subscription spending.
            </p>
          </div>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
            <BudgetDonut
              percent={budget.percent}
              level={budget.level}
            />

            <div className="w-full space-y-3 sm:flex-1">
              <div>
                <p className="text-sm text-muted">Monthly spending</p>
                <p className="mt-1 text-2xl font-bold text-fg">
                  {money(summary.monthlyTotal, summary.currency)}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted">Monthly budget</p>
                <p className="mt-1 text-lg font-semibold text-fg">
                  {budget.budget > 0
                    ? money(budget.budget, summary.currency)
                    : 'Not set'}
                </p>
              </div>

              <div className="flex items-start gap-2 text-sm" role="status">
                <StatusIcon
                  className="mt-0.5 size-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <p className="text-muted">{status.text}</p>
              </div>
            </div>
          </div>
        </Card>

        <CategoryBudgetList
          categories={summary.byCategory}
          budget={budget.budget}
          currency={summary.currency}
        />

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