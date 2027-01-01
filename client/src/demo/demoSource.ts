
import { ApiError } from '../lib/api';
import { nextChargeAfter } from '../lib/calc';

import type { DataSource } from '../features/subscriptions/data/source';
import type { Subscription } from '../types/subscription';
import type { User, ProfilePatch } from '../types/user';

import { demoSubscriptions } from './demoData';

const DEMO_LIMIT = 30;

const initialUser = (): User => ({
  _id: 'demo',
  name: 'Demo User',
  email: 'demo@example.com',
  providers: [],
  settings: {
    currency: 'INR',
    monthlyBudget: 7000,
  },
});

export function createDemoSource() {
  let subscriptions = demoSubscriptions();
  let user = initialUser();

  const find = (id: string) => {
    const subscription = subscriptions.find((s) => s._id === id);

    if (!subscription) {
      throw new ApiError(
        'Subscription not found',
        404,
        'NOT_FOUND',
      );
    }

    return subscription;
  };

  const schedule = (
    subscription: Subscription,
  ): Subscription => {
    if (subscription.isTrial) {
      if (!subscription.trialEndsAt) {
        throw new ApiError(
          'A trial needs an end date',
          400,
          'VALIDATION_ERROR',
        );
      }

      return {
        ...subscription,
        renewalDate: subscription.trialEndsAt,
      };
    }

    const { trialEndsAt, ...regular } = subscription;
    void trialEndsAt;

    return {
      ...regular,
      renewalDate: nextChargeAfter(
        new Date(subscription.startDate),
        subscription.frequency,
      ).toISOString(),
    };
  };

  const replace = (next: Subscription) => {
    subscriptions = subscriptions.map((s) =>
      s._id === next._id ? next : s,
    );

    return next;
  };

  const source: DataSource = {
    list: async () => [...subscriptions],

    create: async (input) => {
      if (subscriptions.length >= DEMO_LIMIT) {
        throw new ApiError(
          `The demo holds up to ${DEMO_LIMIT} subscriptions. Sign up to track more.`,
          409,
          'LIMIT_REACHED',
        );
      }

      if (input.isTrial && !input.trialEndsAt) {
        throw new ApiError(
          'A trial needs an end date',
          400,
          'VALIDATION_ERROR',
        );
      }

      const created: Subscription = schedule({
        ...input,
        _id: `demo-${crypto.randomUUID()}`,
        currency: input.currency ?? user.settings.currency,
        status: 'active',
        isTrial: input.isTrial ?? false,
        renewalDate: input.renewalDate ?? '',
        user: 'demo',
        createdAt: new Date().toISOString(),
      });

      subscriptions = [...subscriptions, created];

      return created;
    },

    update: async (id, patch) => {
      const existing = find(id);

      const updated: Subscription = schedule({
        ...existing,
        ...patch,
        _id: existing._id,
        user: existing.user,
      });

      return replace(updated);
    },

    cancel: async (id) =>
      replace({
        ...find(id),
        status: 'canceled',
        canceledAt: new Date().toISOString(),
      }),

    remove: async (id) => {
      find(id);
      subscriptions = subscriptions.filter((s) => s._id !== id);
    },

    profile: async () => user,

    updateProfile: async (patch: ProfilePatch) => {
      user = {
        ...user,
        name: patch.name ?? user.name,
        settings: {
          ...user.settings,
          ...patch.settings,
        },
      };

      return user;
    },
  };

  return {
    source,
    reset: () => {
      subscriptions = demoSubscriptions();
      user = initialUser();
    },
  };
}

export const demo = createDemoSource();