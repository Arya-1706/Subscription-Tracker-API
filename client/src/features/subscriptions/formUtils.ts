import type { UseFormSetError } from 'react-hook-form';

import type { Subscription } from '../../types/subscription';
import { normalizeApiError } from '../../lib/api';
import { toDateInput } from '../../lib/format';

import type { FormValues } from './formSchema';

export function todayUtcInput() {
  return new Date().toISOString().slice(0, 10);
}

export function toFormValues(
  subscription: Subscription,
): FormValues {
  return {
    name: subscription.name,
    price: subscription.price,
    currency: subscription.currency,
    frequency: subscription.frequency,
    category: subscription.category,
    paymentMethod: subscription.paymentMethod ?? '',
    startDate: toDateInput(subscription.startDate),
    isTrial: subscription.isTrial,
    trialEndsAt: subscription.trialEndsAt
      ? toDateInput(subscription.trialEndsAt)
      : '',
    presetKey: subscription.presetKey ?? '',
  };
}

export function applyServerErrors(
  error: unknown,
  setError: UseFormSetError<FormValues>,
) {
  const apiError = normalizeApiError(error);

  if (!apiError.details?.length) {
    return false;
  }

  const fields = [
    'name',
    'price',
    'currency',
    'frequency',
    'category',
    'paymentMethod',
    'startDate',
    'isTrial',
    'trialEndsAt',
    'presetKey',
  ] as const;

  let mapped = false;

  for (const detail of apiError.details) {
    const field = fields.find(
      (candidate) => candidate === detail.path,
    );

    if (!field) continue;

    setError(field, {
      type: 'server',
      message: detail.message,
    });

    mapped = true;
  }

  return mapped;
}