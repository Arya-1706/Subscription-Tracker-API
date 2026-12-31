import {
  AlertTriangle,
  Check,
  X,
} from 'lucide-react';

import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

import {
  formatDate,
  money,
  relativeDays,
} from '../../lib/format';

import type { Subscription } from '../../types/subscription';

type TrialSubscription = Omit<
  Subscription,
  'startDate' | 'renewalDate'
> & {
  startDate: Date;
  renewalDate: Date;
};

type TrialActionSubscription = Pick<
  Subscription,
  '_id' | 'name'
>;

interface TrialCardProps {
  subscription: TrialSubscription;
  daysLeft: number;
  onKeep: (subscription: TrialActionSubscription) => void;
  onCancel: (subscription: TrialActionSubscription) => void;
}

const frequencyLabels: Record<
  Subscription['frequency'],
  string
> = {
  daily: 'day',
  weekly: 'week',
  monthly: 'month',
  yearly: 'year',
};

export function TrialCard({
  subscription,
  daysLeft,
  onKeep,
  onCancel,
}: TrialCardProps) {
  const isSoon = daysLeft <= 1;

  const countdown =
    daysLeft < 0
      ? `Ended ${relativeDays(daysLeft)}`
      : daysLeft === 0
        ? 'Ends today'
        : daysLeft === 1
          ? 'Ends tomorrow'
          : `${daysLeft} days left`;

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-lg font-bold text-brand">
          {subscription.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-fg">
            {subscription.name}
          </h3>

          <p className="mt-1 text-sm capitalize text-muted">
            {subscription.category}
          </p>
        </div>

        {isSoon && (
          <Badge variant="warning">
            <span className="inline-flex items-center gap-1">
              <AlertTriangle
                className="size-3.5"
                aria-hidden="true"
              />
              Soon
            </span>
          </Badge>
        )}
      </div>

      <div>
        <p className="text-sm text-muted">Trial ends</p>

        <p
          className={`mt-1 text-2xl font-bold ${
            isSoon ? 'text-warning' : 'text-fg'
          }`}
        >
          {countdown}
        </p>

        {subscription.trialEndsAt && (
          <p className="mt-1 text-xs text-muted">
            {formatDate(subscription.trialEndsAt)}
          </p>
        )}
      </div>

      <div className="rounded-xl bg-surface-2 p-4">
        <p className="text-xs text-muted">
          After your free trial
        </p>

        <p className="mt-1 text-lg font-semibold text-fg">
          {money(subscription.price, subscription.currency)}

          <span className="ml-1 text-sm font-normal text-muted">
            / {frequencyLabels[subscription.frequency]}
          </span>
        </p>
      </div>

      <div className="mt-auto grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button
          className="w-full"
          onClick={() => onKeep(subscription)}
        >
          <Check className="mr-2 size-4 shrink-0" />
          Keep it
        </Button>

        <Button
          variant="outline"
          className="w-full whitespace-normal"
          onClick={() => onCancel(subscription)}
        >
          <X className="mr-2 size-4 shrink-0" />
          <span className="text-center leading-tight">
            Cancel before I'm charged
          </span>
        </Button>
      </div>
    </Card>
  );
}