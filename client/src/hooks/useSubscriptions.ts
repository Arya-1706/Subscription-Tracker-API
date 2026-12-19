import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getSubscriptions,
  getUpcomingRenewals,
  getSubscriptionSummary,
  getSubscriptionById,
  createSubscription,
  updateSubscription,
  cancelSubscription,
  deleteSubscription,
} from '../api/subscriptions';

import type {
  CreateSubscriptionData,
  UpdateSubscriptionData,
  SubscriptionFilters,
} from '../types/subscription';

// Centralized query keys
export const subscriptionKeys = {
  all: ['subscriptions'] as const,
  lists: () => [...subscriptionKeys.all, 'list'] as const,
  list: (filters?: SubscriptionFilters) =>
    [...subscriptionKeys.lists(), filters] as const,
  details: () => [...subscriptionKeys.all, 'detail'] as const,
  detail: (id: string) =>
    [...subscriptionKeys.details(), id] as const,
  upcoming: () => [...subscriptionKeys.all, 'upcoming'] as const,
  summary: () => [...subscriptionKeys.all, 'summary'] as const,
};

// Fetch all subscriptions
export const useSubscriptions = (filters?: SubscriptionFilters) => {
  return useQuery({
    queryKey: subscriptionKeys.list(filters),
    queryFn: () => getSubscriptions(filters),
  });
};

// Fetch upcoming renewals
export const useUpcomingRenewals = (days = 30) => {
  return useQuery({
    queryKey: [...subscriptionKeys.upcoming(), days],
    queryFn: () => getUpcomingRenewals(days),
  });
};

// Fetch subscription summary
export const useSubscriptionSummary = () => {
  return useQuery({
    queryKey: subscriptionKeys.summary(),
    queryFn: getSubscriptionSummary,
  });
};

// Fetch one subscription
export const useSubscription = (id: string) => {
  return useQuery({
    queryKey: subscriptionKeys.detail(id),
    queryFn: () => getSubscriptionById(id),
    enabled: Boolean(id),
  });
};

// Create subscription
export const useCreateSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSubscriptionData) =>
      createSubscription(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.all,
      });
    },
  });
};

// Update subscription
export const useUpdateSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateSubscriptionData;
    }) => updateSubscription(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.all,
      });
    },
  });
};

// Cancel subscription
export const useCancelSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelSubscription,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.all,
      });
    },
  });
};

// Delete subscription
export const useDeleteSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSubscription,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.all,
      });
    },
  });
};