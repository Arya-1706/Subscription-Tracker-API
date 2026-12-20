interface SubSource {
  _id: unknown;
  name: string;
  price: number;
  currency: string;
  frequency: string;
  category: string;
  paymentMethod?: string | null;
  status: string;
  isTrial: boolean;
  trialEndsAt?: Date | null;
  startDate: Date;
  renewalDate: Date;
  presetKey?: string | null;
  canceledAt?: Date | null;
  createdAt?: Date;
}

/** workflowRunId and __v never leave the server. */
export const toDTO = (s: SubSource) => ({
  _id: String(s._id),
  name: s.name,
  price: s.price,
  currency: s.currency,
  frequency: s.frequency,
  category: s.category,
  paymentMethod: s.paymentMethod ?? undefined,
  status: s.status,
  isTrial: s.isTrial,
  trialEndsAt: s.trialEndsAt ?? undefined,
  startDate: s.startDate,
  renewalDate: s.renewalDate,
  presetKey: s.presetKey ?? undefined,
  canceledAt: s.canceledAt ?? undefined,
  createdAt: s.createdAt,
});