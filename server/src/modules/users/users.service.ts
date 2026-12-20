import { AppError } from '../../core/AppError';
import { cancelReminders } from '../reminders/reminders.service';
import { User } from './user.model';
import { Subscription } from '../subscriptions/subscription.model';
import type { UpdateMeBody } from './users.schema';

interface PublicUserSource {
  _id: unknown;
  name: string;
  email: string;
  avatar?: string | null;
  settings?: {
    currency?: string;
    monthlyBudget?: number;
    budgetAlertMonth?: string | null;
  } | null;
  providers: { provider: string }[];
}

export const toPublicUser = (u: PublicUserSource) => ({
  _id: String(u._id),
  name: u.name,
  email: u.email,
  avatar: u.avatar ?? undefined,
  settings: {
    currency: u.settings?.currency ?? 'INR',
    monthlyBudget: u.settings?.monthlyBudget ?? 0,
  },
  providers: u.providers.map((p) => p.provider),
});

export async function updateMe(userId: string, patch: UpdateMeBody) {
  const $set: Record<string, unknown> = {};

  if (patch.name !== undefined) {
    $set.name = patch.name;
  }

  if (patch.settings?.currency !== undefined) {
    $set['settings.currency'] = patch.settings.currency;
  }

  if (patch.settings?.monthlyBudget !== undefined) {
    $set['settings.monthlyBudget'] = patch.settings.monthlyBudget;
    $set['settings.budgetAlertMonth'] = null;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set },
    { new: true, runValidators: true },
  );

  if (!user) throw AppError.unauthorized();

  return toPublicUser(user);
}

export async function deleteMe(userId: string) {
  // Find all pending reminder workflow IDs belonging to this user.
  const runIds = await Subscription.distinct('workflowRunId', {
    user: userId,
    workflowRunId: { $ne: null },
  });

  // Best-effort cancellation before deleting subscription records.
  await Promise.allSettled(
    runIds.map((id) => cancelReminders(id)),
  );

  await Subscription.deleteMany({ user: userId });
  await User.deleteOne({ _id: userId });
}