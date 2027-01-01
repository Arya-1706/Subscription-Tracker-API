import type { Subscription } from '../types/subscription';
import type { CalcSub } from './calc';

export const toCalcSubs = (
  subs: Subscription[],
): CalcSub[] =>
  subs.map((s) => ({
    ...s,
    startDate: new Date(s.startDate),
    renewalDate: new Date(s.renewalDate),
    canceledAt: s.canceledAt
      ? new Date(s.canceledAt)
      : undefined,
  }));