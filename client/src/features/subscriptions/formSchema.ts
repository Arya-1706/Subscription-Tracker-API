import { z } from 'zod';

const day = z
  .string()
  .regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/, 'Pick a date');

export const formSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Enter a name')
      .max(60, 'Keep it under 60 characters'),

    price: z
      .number({ error: 'Enter a price' })
      .min(0, 'Price cannot be negative')
      .max(10_000_000, 'That looks too high'),

    currency: z.enum([
      'USD', 'EUR', 'GBP', 'JPY', 'AUD',
      'CAD', 'CHF', 'CNY', 'SEK', 'NZD', 'INR',
    ]),

    frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']),

    category: z.enum([
      'entertainment',
      'productivity',
      'education',
      'health',
      'other',
    ]),

    paymentMethod: z.string().trim().max(40).optional(),

    startDate: day,

    isTrial: z.boolean(),

    trialEndsAt: z.union([day, z.literal('')]).optional(),

    presetKey: z.string().optional(),
  })
  .superRefine((values, context) => {
    if (values.isTrial && !values.trialEndsAt) {
      context.addIssue({
        code: 'custom',
        path: ['trialEndsAt'],
        message: 'Pick the day the trial ends',
      });
    }

    if (
      values.isTrial &&
      values.trialEndsAt &&
      values.trialEndsAt < values.startDate
    ) {
      context.addIssue({
        code: 'custom',
        path: ['trialEndsAt'],
        message: 'The trial cannot end before it starts',
      });
    }
  });

export type FormValues = z.infer<typeof formSchema>;