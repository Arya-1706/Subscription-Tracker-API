import type {
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
} from '../types/subscription';

export type SubscriptionSort =
  | 'renewal'
  | 'price-desc'
  | 'name';

export interface SubscriptionFilterOptions {
  query?: string;
  status?: SubscriptionStatus | 'all';
  category?: SubscriptionCategory | 'all';
  sort?: SubscriptionSort;
}

export function filterSubs(
  subscriptions: Subscription[],
  options: SubscriptionFilterOptions = {},
): Subscription[] {
  const {
    query = '',
    status = 'all',
    category = 'all',
    sort = 'renewal',
  } = options;

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = subscriptions.filter((subscription) => {
    const matchesQuery =
      !normalizedQuery ||
      subscription.name.toLowerCase().includes(normalizedQuery);

    const matchesStatus =
      status === 'all' || subscription.status === status;

    const matchesCategory =
      category === 'all' || subscription.category === category;

    return matchesQuery && matchesStatus && matchesCategory;
  });

  return filtered.sort((a, b) => {
    switch (sort) {
      case 'price-desc':
        return b.price - a.price;

      case 'name':
        return a.name.localeCompare(b.name);

      case 'renewal':
      default:
        return (
          new Date(a.renewalDate).getTime() -
          new Date(b.renewalDate).getTime()
        );
    }
  });
}