import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { BrandLogo } from '../../components/BrandLogo';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { PageHeader } from '../../components/layout/PageHeader';

import { filterSubs } from '../../lib/filterSubs';
import type { SubscriptionSort } from '../../lib/filterSubs';
import { PRESETS } from '../../lib/presets';

import type {
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
} from '../../types/subscription';

import { useAddSubscription } from './AddSubscriptionProvider';
import { SubscriptionForm } from './SubscriptionForm';
import { useSubscriptionActions, useSubscriptions } from './data/hooks';
import { SubscriptionCard } from './SubscriptionCard';
import { SubscriptionToolbar } from './SubscriptionToolbar';

const STATUSES: SubscriptionStatus[] = ['active', 'canceled'];

const CATEGORIES: SubscriptionCategory[] = [
  'entertainment',
  'productivity',
  'education',
  'health',
  'other',
];

const SORTS: SubscriptionSort[] = [
  'renewal',
  'price-desc',
  'name',
];

type PendingAction = {
  type: 'cancel' | 'delete';
  subscription: Subscription;
};

export function SubscriptionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openAdd } = useAddSubscription();

  const [editingSubscription, setEditingSubscription] =
    useState<Subscription | null>(null);

  const [pendingAction, setPendingAction] =
    useState<PendingAction | null>(null);

  const actions = useSubscriptionActions();

  const {
    data: subscriptions = [],
    isLoading,
    isError,
    refetch,
  } = useSubscriptions();

  const query = searchParams.get('q') ?? '';
  const rawStatus = searchParams.get('status');
  const rawCategory = searchParams.get('category');
  const rawSort = searchParams.get('sort');

  const status =
    rawStatus && STATUSES.includes(rawStatus as SubscriptionStatus)
      ? (rawStatus as SubscriptionStatus)
      : 'all';

  const category =
    rawCategory &&
    CATEGORIES.includes(rawCategory as SubscriptionCategory)
      ? (rawCategory as SubscriptionCategory)
      : 'all';

  const sort =
    rawSort && SORTS.includes(rawSort as SubscriptionSort)
      ? (rawSort as SubscriptionSort)
      : 'renewal';

  const filteredSubscriptions = useMemo(
    () =>
      filterSubs(subscriptions, {
        query,
        status,
        category,
        sort,
      }),
    [subscriptions, query, status, category, sort],
  );

  const hasFilters =
    Boolean(query.trim()) ||
    status !== 'all' ||
    category !== 'all';

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const closeConfirmation = () => setPendingAction(null);

  const confirmAction = () => {
    if (!pendingAction) return;

    const { type, subscription } = pendingAction;

    const options = {
      onSuccess: closeConfirmation,
    };

    if (type === 'cancel') {
      actions.cancel.mutate(subscription._id, options);
    } else {
      actions.remove.mutate(subscription._id, options);
    }
  };

  const isActionPending =
    actions.cancel.isPending || actions.remove.isPending;

  const pageHeader = (
    <PageHeader
      title="Subscriptions"
      subtitle="Everything you pay for, in one place."
    />
  );

  if (isLoading) {
    return (
      <>
        {pageHeader}

        <section className="space-y-6">
          <Skeleton className="h-36 rounded-2xl" />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-44 rounded-2xl" />
            ))}
          </div>
        </section>
      </>
    );
  }

  if (isError) {
    return (
      <>
        {pageHeader}

        <ErrorState
          title="Couldn't load subscriptions"
          description="Something went wrong while fetching your subscriptions. Please try again."
          onRetry={() => void refetch()}
        />
      </>
    );
  }

  return (
    <>
      {pageHeader}

      <section className="space-y-6">
        <SubscriptionToolbar
          total={subscriptions.length}
          filtered={filteredSubscriptions.length}
        />

        {filteredSubscriptions.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredSubscriptions.map((subscription) => (
              <SubscriptionCard
                key={subscription._id}
                subscription={subscription}
                onEdit={setEditingSubscription}
                onCancel={(item) =>
                  setPendingAction({ type: 'cancel', subscription: item })
                }
                onDelete={(item) =>
                  setPendingAction({ type: 'delete', subscription: item })
                }
              />
            ))}
          </div>
        ) : hasFilters ? (
          <EmptyState
            title="No matching subscriptions"
            description="Try changing your search or filters to find what you are looking for."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="space-y-6">
            <EmptyState
              title="No subscriptions yet"
              description="Add your first subscription to start tracking recurring payments and renewal dates."
              action={
                <Button onClick={() => openAdd()}>
                  Add your first subscription
                </Button>
              }
            />

            <div className="rounded-2xl border border-line bg-surface p-5">
              <p className="mb-4 text-center text-sm font-medium text-muted">
                Or get started with a popular service
              </p>

              <div className="flex flex-wrap justify-center gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => openAdd(preset)}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <BrandLogo
                      presetKey={preset.key}
                      name={preset.name}
                      size={24}
                    />
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={Boolean(editingSubscription)}
        onOpenChange={(open) => {
          if (!open) setEditingSubscription(null);
        }}
        title="Edit subscription"
        description="Update the details of your subscription."
      >
        {editingSubscription && (
          <SubscriptionForm
            subscription={editingSubscription}
            onSuccess={() => setEditingSubscription(null)}
            onCancel={() => setEditingSubscription(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !isActionPending) closeConfirmation();
        }}
        title={
          pendingAction?.type === 'delete'
            ? 'Delete subscription?'
            : 'Mark subscription as canceled?'
        }
        description={
          pendingAction?.type === 'delete'
            ? 'This will permanently remove this subscription from your tracker.'
            : 'This will mark the subscription as canceled in your tracker. It will not cancel the actual service or stop its billing.'
        }
        confirmLabel={
          pendingAction?.type === 'delete' ? 'Delete' : 'Mark as canceled'
        }
        onConfirm={confirmAction}
        loading={isActionPending}
        variant="danger"
      />
    </>
  );
}