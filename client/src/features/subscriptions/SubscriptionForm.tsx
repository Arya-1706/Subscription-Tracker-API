import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { PRESETS, type Preset } from '../../lib/presets';
import { useProfile } from './data/hooks';
import { useSubscriptionActions } from './data/hooks';

import type {
  CreateSubscriptionData,
  Subscription,
  UpdateSubscriptionData,
} from '../../types/subscription';

import { formSchema, type FormValues } from './formSchema';
import {
  applyServerErrors,
  todayUtcInput,
  toFormValues,
} from './formUtils';

interface SubscriptionFormProps {
  subscription?: Subscription;
  preset?: Preset;
  initialTrial?: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ring';

export function SubscriptionForm({
  subscription,
  preset,
  initialTrial = false,
  onSuccess,
  onCancel,
}: SubscriptionFormProps) {
  const { settings } = useProfile();
  const { create, update } = useSubscriptionActions();

  const isEditing = Boolean(subscription);
  const isSaving = create.isPending || update.isPending;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    setError,
    watch,
    formState: { errors, dirtyFields },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      price: undefined,
      currency: settings.currency,
      frequency: 'monthly',
      category: 'other',
      paymentMethod: '',
      startDate: todayUtcInput(),
      isTrial: initialTrial,
      trialEndsAt: '',
      presetKey: '',
    },
  });

  const isTrial = watch('isTrial');

  useEffect(() => {
    const initialValues: FormValues = subscription
      ? toFormValues(subscription)
      : {
          name: '',
          price: undefined as unknown as number,
          currency: settings.currency,
          frequency: 'monthly',
          category: 'other',
          paymentMethod: '',
          startDate: todayUtcInput(),
          isTrial: initialTrial,
          trialEndsAt: '',
          presetKey: '',
        };

    if (preset && !subscription) {
      initialValues.name = preset.name;
      initialValues.category = preset.category;
      initialValues.frequency = preset.frequency;
      initialValues.presetKey = preset.key;
    }

    reset(initialValues);

    if (preset && !subscription) {
      setFocus('price');
    }
  }, [
    subscription,
    preset,
    initialTrial,
    settings.currency,
    reset,
    setFocus,
  ]);

  function selectPreset(key: string) {
    // Selecting "Choose a service" clears the preset identity.
    if (!key) {
      setValue('presetKey', '', { shouldDirty: true });
      return;
    }

    const selected = PRESETS.find((item) => item.key === key);

    if (!selected) return;

    setValue('name', selected.name, { shouldDirty: true });
    setValue('category', selected.category, { shouldDirty: true });
    setValue('frequency', selected.frequency, { shouldDirty: true });
    setValue('presetKey', selected.key, { shouldDirty: true });

    setFocus('price');
  }

  async function onSubmit(values: FormValues) {
    const payload: CreateSubscriptionData = {
      name: values.name.trim(),
      price: values.price,
      currency: values.currency,
      frequency: values.frequency,
      category: values.category,
      startDate: values.startDate,
      isTrial: values.isTrial,
      ...(values.paymentMethod
        ? { paymentMethod: values.paymentMethod }
        : {}),
      ...(values.isTrial && values.trialEndsAt
        ? { trialEndsAt: values.trialEndsAt }
        : {}),
      ...(values.presetKey
        ? { presetKey: values.presetKey }
        : {}),
    };

    try {
      if (subscription) {
        const patch: UpdateSubscriptionData = {};

        for (const key of Object.keys(dirtyFields) as Array<
          keyof FormValues
        >) {
          if (dirtyFields[key]) {
            Object.assign(patch, {
              [key]: payload[key as keyof CreateSubscriptionData],
            });
          }
        }

        await update.mutateAsync({
          id: subscription._id,
          patch,
        });

        toast.success('Subscription updated');
      } else {
        await create.mutateAsync(payload);
        toast.success('Subscription added');
      }

      onSuccess();
    } catch (error) {
      const mapped = applyServerErrors(error, setError);

      if (!mapped) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Could not save subscription',
        );
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {!isEditing && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-fg">
            Quick add a service
          </label>

          <select
            className={inputClass}
            value={watch('presetKey') ?? ''}
            onChange={(event) => selectPreset(event.target.value)}
          >
            <option value="">
              Choose a service
            </option>

            {PRESETS.map((preset) => (
              <option key={preset.key} value={preset.key}>
                {preset.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium text-fg">
          Subscription name
        </label>

        <input
          {...register('name')}
          placeholder="e.g. Netflix"
          className={inputClass}
        />

        {errors.name && (
          <p className="text-sm text-danger">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="text-sm font-medium text-fg">
            Price
          </label>

          <input
            {...register('price', { valueAsNumber: true })}
            type="number"
            min="0"
            step="0.01"
            placeholder="Enter price"
            className={inputClass}
          />

          {errors.price && (
            <p className="text-sm text-danger">
              {errors.price.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-fg">
            Currency
          </label>

          <select {...register('currency')} className={inputClass}>
            {[
              'INR',
              'USD',
              'EUR',
              'GBP',
              'JPY',
              'AUD',
              'CAD',
              'CHF',
              'CNY',
              'SEK',
              'NZD',
            ].map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label className="text-sm font-medium text-fg">
            Billing frequency
          </label>

          <select {...register('frequency')} className={inputClass}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-fg">
            Category
          </label>

          <select {...register('category')} className={inputClass}>
            <option value="entertainment">Entertainment</option>
            <option value="productivity">Productivity</option>
            <option value="education">Education</option>
            <option value="health">Health</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-fg">
          Payment method
        </label>

        <select {...register('paymentMethod')} className={inputClass}>
          <option value="" disabled>
            Choose a payment method
          </option>
          <option value="credit card">Credit card</option>
          <option value="debit card">Debit card</option>
          <option value="upi">UPI</option>
          <option value="bank transfer">Bank transfer</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-fg">
          Start date
        </label>

        <input
          {...register('startDate')}
          type="date"
          className={inputClass}
        />

        {errors.startDate && (
          <p className="text-sm text-danger">
            {errors.startDate.message}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <input
          {...register('isTrial')}
          type="checkbox"
          id="isTrial"
          className="size-4 accent-primary"
        />

        <label
          htmlFor="isTrial"
          className="text-sm font-medium text-fg"
        >
          This subscription has a free trial
        </label>
      </div>

      {isTrial && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-fg">
            Trial end date
          </label>

          <input
            {...register('trialEndsAt')}
            type="date"
            className={inputClass}
          />

          {errors.trialEndsAt && (
            <p className="text-sm text-danger">
              {errors.trialEndsAt.message}
            </p>
          )}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="h-10 rounded-full border border-line px-4 text-sm font-medium text-fg transition hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {isSaving
            ? 'Saving...'
            : isEditing
              ? 'Save changes'
              : 'Add subscription'}
        </button>
      </div>
    </form>
  );
}