import { useState } from 'react';
import { toast } from 'sonner';

import { PageHeader } from '../../components/layout/PageHeader';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ErrorState } from '../../components/ui/States';
import { Skeleton } from '../../components/ui/Skeleton';
import type { Subscription } from '../../types/subscription';

import { useAddSubscription } from '../subscriptions/AddSubscriptionProvider';
import {
  useDerived,
  useSubscriptionActions,
  useSubscriptions,
} from '../subscriptions/data/hooks';

import { TrialCard } from './TrialCard';
import { TrialsEmptyState } from './TrialsEmptyState';

export function TrialsPage() {
  const { openAdd } = useAddSubscription();

  const { trials } = useDerived();

  const {
    isLoading,
    isError,
    refetch,
  } = useSubscriptions();

  const actions = useSubscriptionActions();

  const [pendingCancellation, setPendingCancellation] =
    useState<Pick<Subscription, '_id' | 'name'> | null>(null);

  const [keepingId, setKeepingId] = useState<string | null>(null);

  const pageHeader = (
    <PageHeader
      title="Trials"
      subtitle="Free trials that are about to become charges."
    />
  );

  const cancelTrial = () => {
    if (!pendingCancellation) return;

    actions.cancel.mutate(pendingCancellation._id, {
      onSuccess: () => {
        toast.success('Trial marked as canceled');
        setPendingCancellation(null);
      },
      onError: () => {
        toast.error('Could not cancel this trial. Please try again.');
      },
    });
  };

  const keepTrial = (
    subscription: Pick<Subscription, '_id' | 'name'>,
  ) => {
    setKeepingId(subscription._id);

    actions.update.mutate(
      {
        id: subscription._id,
        patch: {
          isTrial: false,
          trialEndsAt: undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            `${subscription.name} is now tracked as a regular subscription`,
          );
        },
        onError: () => {
          toast.error('Could not update this trial. Please try again.');
        },
        onSettled: () => {
          setKeepingId(null);
        },
      },
    );
  };

  if (isLoading) {
    return (
      <>
        {pageHeader}

        <section
          aria-label="Loading trials"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-72 rounded-2xl"
            />
          ))}
        </section>
      </>
    );
  }

  if (isError) {
    return (
      <>
        {pageHeader}

        <ErrorState
          title="Couldn't load your trials"
          description="Something went wrong while fetching your free trials. Please try again."
          onRetry={() => void refetch()}
        />
      </>
    );
  }

  return (
    <>
      {pageHeader}

      <section className="space-y-6">
        {trials.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">
                {trials.length}{' '}
                {trials.length === 1 ? 'active trial' : 'active trials'}
              </p>

              <p className="text-xs text-muted">
                Sorted by ending date
              </p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {trials.map(({ sub, daysLeft }) => (
                <li
                  key={sub._id}
                  className="relative"
                >
                  <TrialCard
                    subscription={sub}
                    daysLeft={daysLeft}
                    onKeep={keepTrial}
                    onCancel={setPendingCancellation}
                  />

                  {keepingId === sub._id && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-bg/70 backdrop-blur-[2px]">
                      <p
                        role="status"
                        className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium text-fg shadow-card"
                      >
                        Updating trial...
                      </p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <TrialsEmptyState
            onAddTrial={() => openAdd({ trial: true })}
          />
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingCancellation)}
        onOpenChange={(open) => {
          if (!open && !actions.cancel.isPending) {
            setPendingCancellation(null);
          }
        }}
        title="Cancel this free trial?"
        description="This stops reminders here. You still need to cancel the trial with the service itself."
        confirmLabel="Mark as canceled"
        onConfirm={cancelTrial}
        loading={actions.cancel.isPending}
        variant="danger"
      />
    </>
  );
}