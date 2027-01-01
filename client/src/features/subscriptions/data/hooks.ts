import { useMemo } from 'react';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useMode } from '../../../app/mode';
import { budgetStatus, summarize } from '../../../lib/calc';
import { daysUntil } from '../../../lib/format';
import { toCalcSubs } from '../../../lib/toCalc';

import type { Subscription } from '../../../types/subscription';
import type { ProfilePatch } from '../../../types/user';

import { useSource } from './DataProvider';

const FALLBACK = {
  currency: 'INR' as const,
  monthlyBudget: 0,
};

export function useSubscriptions() {
  const source = useSource();
  const { mode } = useMode();

  return useQuery({
    queryKey: [mode, 'subs'],
    queryFn: () => source.list(),
  });
}

export function useProfile() {
  const source = useSource();
  const { mode } = useMode();

  const query = useQuery({
    queryKey: [mode, 'profile'],
    queryFn: () => source.profile(),
  });

  return {
    ...query,
    settings: query.data?.settings ?? FALLBACK,
    user: query.data,
  };
}

/** Shared calculations for dashboard, budget and trials. */
export function useDerived() {
  const subs = useSubscriptions();
  const { settings } = useProfile();

  return useMemo(() => {
    const all = toCalcSubs(subs.data ?? []);

    const active = all.filter(
      (s) => s.status === 'active',
    );

    const summary = summarize(active, settings.currency);

    // Keep original Subscription objects for UI components.
    const trials = (subs.data ?? [])
      .filter((s) => s.status === 'active' && s.isTrial)
      .map((sub) => ({
        sub,
        daysLeft: daysUntil(new Date(sub.renewalDate)),
      }))
      .sort((a, b) => a.daysLeft - b.daysLeft);

    return {
      all,
      active,
      summary,
      budget: budgetStatus(
        summary.monthlyTotal,
        settings.monthlyBudget,
      ),
      trials,
    };
  }, [subs.data, settings.currency, settings.monthlyBudget]);
}

/** Shared subscription mutations. */
export function useSubscriptionActions() {
  const source = useSource();
  const { mode } = useMode();
  const queryClient = useQueryClient();

  const key = [mode, 'subs'] as const;

  const optimistic = (
    apply: (list: Subscription[], id: string) => Subscription[],
  ) => ({
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: key });

      const previous =
        queryClient.getQueryData<Subscription[]>(key);

      queryClient.setQueryData<Subscription[]>(
        key,
        (list = []) => apply(list, id),
      );

      return { previous };
    },

    onError: (
      _error: unknown,
      _id: string,
      context?: { previous?: Subscription[] },
    ) => {
      queryClient.setQueryData(key, context?.previous);
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
    },
  });

  const refresh = {
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: key }),
  };

  return {
    create: useMutation({
      mutationFn: source.create,
      ...refresh,
      meta: { silent: true },
    }),

    update: useMutation({
      mutationFn: (values: {
        id: string;
        patch: Parameters<typeof source.update>[1];
      }) => source.update(values.id, values.patch),
      ...refresh,
      meta: { silent: true },
    }),

    cancel: useMutation({
      mutationFn: source.cancel,
      ...optimistic((list, id) =>
        list.map((s) =>
          s._id === id
            ? { ...s, status: 'canceled' as const }
            : s,
        ),
      ),
    }),

    remove: useMutation({
      mutationFn: source.remove,
      ...optimistic((list, id) =>
        list.filter((s) => s._id !== id),
      ),
    }),

    updateProfile: useMutation({
      mutationFn: (patch: ProfilePatch) =>
        source.updateProfile(patch),
      onSuccess: () =>
        queryClient.invalidateQueries({
          queryKey: [mode, 'profile'],
        }),
    }),
  };
}