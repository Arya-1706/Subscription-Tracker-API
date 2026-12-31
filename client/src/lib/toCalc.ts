import type { Subscription } from '../types/subscription';

export const toCalcSubs = (subs: Subscription[]) =>
  subs.map((s) => ({
    ...s,
    startDate: new Date(s.startDate),
    renewalDate: new Date(s.renewalDate),
  }));