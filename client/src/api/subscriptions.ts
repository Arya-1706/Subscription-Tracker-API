import api from './axios';

import type {
  Subscription,
  CreateSubscriptionData,
  UpdateSubscriptionData,
  SubscriptionFilters,
  SubscriptionSummary,
} from '../types/subscription';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface DeleteResponse {
  success: boolean;
  message: string;
}

// 1. Get all subscriptions (supports status/category filters)
export const getSubscriptions = async (
  filters?: SubscriptionFilters
): Promise<Subscription[]> => {
  const response = await api.get<ApiResponse<Subscription[]>>(
    '/subscriptions',
    { params: filters }
  );

  return response.data.data;
};

// 2. Get upcoming renewals
export const getUpcomingRenewals = async (
  days = 30
): Promise<Subscription[]> => {
  const response = await api.get<ApiResponse<Subscription[]>>(
    '/subscriptions/upcoming-renewals',
    { params: { days } }
  );

  return response.data.data;
};

// 3. Get subscription summary
export const getSubscriptionSummary = async (): Promise<
  SubscriptionSummary[]
> => {
  const response = await api.get<ApiResponse<SubscriptionSummary[]>>(
    '/subscriptions/summary'
  );

  return response.data.data;
};

// 4. Get a subscription by ID
export const getSubscriptionById = async (
  id: string
): Promise<Subscription> => {
  const response = await api.get<ApiResponse<Subscription>>(
    `/subscriptions/${id}`
  );

  return response.data.data;
};

// 5. Create a subscription
export const createSubscription = async (
  data: CreateSubscriptionData
): Promise<Subscription> => {
  const response = await api.post<ApiResponse<Subscription>>(
    '/subscriptions',
    data
  );

  return response.data.data;
};

// 6. Update a subscription
export const updateSubscription = async (
  id: string,
  data: UpdateSubscriptionData
): Promise<Subscription> => {
  const response = await api.put<ApiResponse<Subscription>>(
    `/subscriptions/${id}`,
    data
  );

  return response.data.data;
};

// 7. Cancel a subscription
export const cancelSubscription = async (
  id: string
): Promise<Subscription> => {
  const response = await api.put<ApiResponse<Subscription>>(
    `/subscriptions/${id}/cancel`
  );

  return response.data.data;
};

// 8. Delete a subscription
export const deleteSubscription = async (
  id: string
): Promise<DeleteResponse> => {
  const response = await api.delete<DeleteResponse>(
    `/subscriptions/${id}`
  );

  return response.data;
};