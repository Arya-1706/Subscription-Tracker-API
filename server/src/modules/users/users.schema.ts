import { z } from 'zod';
import { CURRENCIES } from '../../config/constants';

export const updateMeBody = z
  .strictObject({
    name: z.string().trim().min(2).max(50).optional(),
    settings: z
      .strictObject({
        currency: z.enum(CURRENCIES).optional(),
        monthlyBudget: z.number().min(0).max(100_000_000).optional(),
      })
      .optional(),
  })
  .refine(
    (b) =>
      b.name !== undefined ||
      b.settings?.currency !== undefined ||
      b.settings?.monthlyBudget !== undefined,
    'Nothing to update',
  );

export const deleteMeBody = z.strictObject({
  confirm: z.literal('DELETE'),
});

export type UpdateMeBody = z.infer<typeof updateMeBody>;