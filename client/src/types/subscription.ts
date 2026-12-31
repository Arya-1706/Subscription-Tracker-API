export type SubscriptionFrequency =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly';

export type SubscriptionCategory =
  | 'entertainment'
  | 'productivity'
  | 'education'
  | 'health'
  | 'other';

export type PaymentMethod =
  | 'credit card'
  | 'debit card'
  | 'paypal'
  | 'bank transfer'
  | 'other';

export type SubscriptionStatus =
  | 'active'
  | 'canceled'
  | 'paused';

export type Currency =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'JPY'
  | 'AUD'
  | 'CAD'
  | 'CHF'
  | 'CNY'
  | 'SEK'
  | 'NZD'
  | 'INR';

export interface Subscription {
  _id: string;
  name: string;
  price: number;
  currency: Currency;
  frequency: SubscriptionFrequency;
  category: SubscriptionCategory;
  paymentMethod?: string;
  status: SubscriptionStatus;

  isTrial: boolean;
  trialEndsAt?: string;
  presetKey?: string;
  canceledAt?: string;

  startDate: string;
  renewalDate: string;

  createdAt?: string;

  // Retained for compatibility with older client code.
  user?: string;
  workflowRunId?: string;
  updatedAt?: string;
}

export interface CreateSubscriptionData {
  name: string;
  price: number;
  currency?: Currency;
  frequency: SubscriptionFrequency;
  category: SubscriptionCategory;
  paymentMethod?: string;
  startDate: string;
  isTrial?: boolean;
  trialEndsAt?: string;
  presetKey?: string;
  renewalDate?: string;
}

export type UpdateSubscriptionData =
  Partial<CreateSubscriptionData>;

export interface SubscriptionFilters {
  status?: SubscriptionStatus;
  category?: SubscriptionCategory;
}

export interface SubscriptionSummary {
  _id: SubscriptionCategory;
  monthlySpend: number;
  yearlySpend: number;
  subscriptionCount: number;
}