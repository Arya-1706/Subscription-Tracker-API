import { z } from 'zod';

import {
  CATEGORIES,
  CURRENCIES,
  FREQUENCIES,
} from '../../config/constants';
import { utcDay } from '../../core/date';

// Accepts a date or full ISO string.
// Always normalizes it to midnight UTC.
const day = z
  .coerce.date()
  .refine(
    (d) => d.getUTCFullYear() >= 2000 && d.getUTCFullYear() <= 2100,
    'Date is out of range',
  )
  .transform((d) => utcDay(d).toDate());

const fields = {
  name: z.string().trim().min(1, 'Name is required').max(60),
  price: z.number().min(0).max(10_000_000),
  currency: z.enum(CURRENCIES).optional(),
  frequency: z.enum(FREQUENCIES),
  category: z.enum(CATEGORIES),
  paymentMethod: z.string().trim().max(40).optional(),
  startDate: day,
  isTrial: z.boolean().default(false),
  trialEndsAt: day.optional(),
  presetKey: z.string().trim().max(40).optional(),
};

// Strict object: prevents users from injecting internal fields.
const base = z.strictObject(fields);

export const createBody = base.superRefine((v, ctx) => {
  const issue = (message: string) =>
    ctx.addIssue({
      code: 'custom',
      path: ['trialEndsAt'],
      message,
    });

  if (v.isTrial && !v.trialEndsAt) {
    issue('Trial end date is required');
  }

  if (!v.isTrial && v.trialEndsAt) {
    issue('Only free trials have an end date');
  }

  if (
    v.isTrial &&
    v.trialEndsAt &&
    v.trialEndsAt < v.startDate
  ) {
    issue('Trial cannot end before it starts');
  }
});

export const updateBody = base
  .partial()
  .refine(
    (b) => Object.keys(b).length > 0,
    'Nothing to update',
  );

export const listQuery = z.object({
  status: z.enum(['active', 'canceled']).optional(),
  category: z.enum(CATEGORIES).optional(),
  q: z.string().trim().max(60).optional(),
  sort: z
    .enum([
      'renewalDate',
      '-renewalDate',
      'price',
      '-price',
      'name',
      '-createdAt',
    ])
    .default('renewalDate'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export const monthQuery = z.object({
  month: z
    .string()
    .regex(/^[0-9]{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM')
    .optional(),
});

export const idParams = z.object({
  id: z.string().max(40),
});

export type CreateBody = z.output<typeof createBody>;
export type UpdateBody = z.output<typeof updateBody>;
export type ListQuery = z.output<typeof listQuery>;