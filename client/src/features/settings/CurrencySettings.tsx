import { useState } from 'react';
import { Coins, Info } from 'lucide-react';
import { toast } from 'sonner';

import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

import {
  useProfile,
  useSubscriptionActions,
} from '../subscriptions/data/hooks';

import type { Currency } from '@/types/subscription';

const CURRENCIES: {
  value: Currency;
  label: string;
}[] = [
  { value: 'INR', label: 'Indian Rupee (INR ₹)' },
  { value: 'USD', label: 'US Dollar (USD $)' },
  { value: 'EUR', label: 'Euro (EUR €)' },
  { value: 'GBP', label: 'British Pound (GBP £)' },
  { value: 'JPY', label: 'Japanese Yen (JPY ¥)' },
  { value: 'AUD', label: 'Australian Dollar (AUD $)' },
  { value: 'CAD', label: 'Canadian Dollar (CAD $)' },
  { value: 'CHF', label: 'Swiss Franc (CHF)' },
  { value: 'CNY', label: 'Chinese Yuan (CNY ¥)' },
  { value: 'SEK', label: 'Swedish Krona (SEK)' },
  { value: 'NZD', label: 'New Zealand Dollar (NZD $)' },
];

export function CurrencySettings() {
  const { settings, isLoading, isError } = useProfile();
  const { updateProfile } = useSubscriptionActions();

  const [currency, setCurrency] = useState<Currency>(
    settings.currency,
  );

  const saveCurrency = async () => {
    try {
      await updateProfile.mutateAsync({
        settings: { currency },
      });

      toast.success('Currency preference updated.');
    } catch {
      toast.error('Unable to update currency. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <Card>
        <div className="space-y-4">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-11 w-full" />
        </div>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <p className="text-sm text-danger" role="alert">
          Couldn't load currency preferences.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-surface-2">
          <Coins
            className="size-5 text-primary"
            aria-hidden="true"
          />
        </div>

        <div>
          <h3 className="font-display text-lg text-fg">
            Currency
          </h3>
          <p className="text-sm text-muted">
            Choose your preferred display currency.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="preferred-currency"
            className="block text-sm font-medium text-fg"
          >
            Preferred currency
          </label>

          <select
            id="preferred-currency"
            value={currency}
            onChange={(event) =>
              setCurrency(event.target.value as Currency)
            }
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
          >
            {CURRENCIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-surface-2 p-3">
          <Info
            className="mt-0.5 size-4 shrink-0 text-muted"
            aria-hidden="true"
          />

          <p className="text-sm leading-6 text-muted">
            Changing your preferred currency changes which
            subscriptions are counted in your spending totals.
            Subscriptions in other currencies are excluded rather
            than automatically converted.
          </p>
        </div>

        <button
          type="button"
          onClick={saveCurrency}
          disabled={
            updateProfile.isPending ||
            currency === settings.currency
          }
          className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateProfile.isPending
            ? 'Saving...'
            : 'Save currency'}
        </button>
      </div>
    </Card>
  );
}