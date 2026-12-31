import api from '../../../api/axios';

import {
  getSubscriptions,
  createSubscription,
  updateSubscription,
  cancelSubscription,
  deleteSubscription,
} from '../../../api/subscriptions';

import { getCurrentUser } from '../../../api/auth';

import type { DataSource } from './source';
import type { User, ProfilePatch } from '../../../types/user';

interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: unknown;
}

export const apiSource: DataSource = {
  list: async () => {
    return getSubscriptions();
  },

  create: async (input) => {
    return createSubscription(input);
  },

  update: async (id, patch) => {
    return updateSubscription(id, patch);
  },

  cancel: async (id) => {
    return cancelSubscription(id);
  },

  remove: async (id) => {
    await deleteSubscription(id);
  },

  profile: async () => {
    return getCurrentUser();
  },

  updateProfile: async (patch: ProfilePatch) => {
    const response = await api.patch<ApiResponse<User>>(
      '/users/me',
      patch,
    );

    return response.data.data;
  },
};