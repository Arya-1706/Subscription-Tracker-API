import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { MoreHorizontal, Pencil, Ban, Trash2 } from 'lucide-react';

import type { Subscription } from '../../types/subscription';

import { BrandLogo } from '../../components/BrandLogo';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';

import {
  daysUntil,
  formatDate,
  money,
  relativeDays,
} from '../../lib/format';

interface SubscriptionCardProps {
  subscription: Subscription;
  onEdit: (subscription: Subscription) => void;
  onCancel: (subscription: Subscription) => void;
  onDelete: (subscription: Subscription) => void;
}

const frequencyLabels: Record<Subscription['frequency'], string> = {
  daily: 'day',
  weekly: 'week',
  monthly: 'month',
  yearly: 'year',
};

export function SubscriptionCard({
  subscription,
  onEdit,
  onCancel,
  onDelete,
}: SubscriptionCardProps) {
  const {
    name,
    price,
    currency,
    frequency,
    category,
    status,
    isTrial,
    renewalDate,
    presetKey,
  } = subscription;

  const daysLeft = daysUntil(renewalDate);
  const isCanceled = status === 'canceled';

  return (
    <Card
      className={`space-y-4 rounded-2xl ${
        isCanceled ? 'opacity-70' : ''
      }`}
    >
      <div className="flex items-center gap-3">
        <BrandLogo
          presetKey={presetKey}
          name={name}
          size={40}
        />

        <div className="min-w-0 flex-1">
          <h3
            className="truncate font-semibold text-fg"
            title={name}
          >
            {name}
          </h3>

          <p className="text-sm capitalize text-muted">
            {category}
          </p>
        </div>

        <Badge
          variant={status === 'active' ? 'success' : 'default'}
        >
          {status}
        </Badge>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              aria-label={`Actions for ${name}`}
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <MoreHorizontal className="size-5" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 min-w-40 rounded-xl border border-line bg-surface p-1 shadow-card"
            >
              <DropdownMenu.Item
                onSelect={() => onEdit(subscription)}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-fg outline-none hover:bg-surface-2 focus:bg-surface-2"
              >
                <Pencil className="size-4" />
                Edit
              </DropdownMenu.Item>

              {status === 'active' && (
                <DropdownMenu.Item
                  onSelect={() => onCancel(subscription)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-fg outline-none hover:bg-surface-2 focus:bg-surface-2"
                >
                  <Ban className="size-4" />
                  Mark as canceled
                </DropdownMenu.Item>
              )}

              <DropdownMenu.Separator className="my-1 h-px bg-line" />

              <DropdownMenu.Item
                onSelect={() => onDelete(subscription)}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger outline-none hover:bg-danger/10 focus:bg-danger/10"
              >
                <Trash2 className="size-4" />
                Delete
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>

      <div>
        <p className="text-2xl font-bold tracking-tight text-fg">
          {money(price, currency)}
          <span className="ml-1 text-sm font-normal tracking-normal text-muted">
            / {frequencyLabels[frequency]}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <div>
          <p className="text-xs text-muted">
            Next renewal
          </p>

          <p
            className="text-sm font-medium text-fg"
            title={formatDate(renewalDate)}
          >
            {isCanceled ? 'Canceled' : relativeDays(daysLeft)}
          </p>
        </div>

        {isTrial && status === 'active' && (
          <Badge variant="warning">
            Free trial
          </Badge>
        )}
      </div>
    </Card>
  );
}