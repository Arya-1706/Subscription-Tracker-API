import { useState } from 'react';
import { Coins, Info } from 'lucide-react';
import { toast } from 'sonner';

import { Card } from '@/components/ui/Card';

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
        <p className="text-sm text-muted">
          Loading currency preferences...
        </p>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <p className="text-sm text-danger">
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
          <h3 className="font-semibold text-fg">Currency</h3>
          <p className="text-sm text-muted">
            Choose your preferred display currency.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="preferred-currency"
            className="mb-1.5 block text-sm font-medium text-fg"
          >
            Preferred currency
          </label>

          <select
            id="preferred-currency"
            value={currency}
            onChange={(event) =>
              setCurrency(event.target.value as Currency)
            }
            className="w-full rounded-xl border border-line bg-bg px-4 py-3 text-fg outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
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

          <p className="text-sm text-muted">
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
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateProfile.isPending
            ? 'Saving...'
            : 'Save currency'}
        </button>
      </div>
    </Card>
  );
}