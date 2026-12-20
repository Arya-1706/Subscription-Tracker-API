import { Client } from '@upstash/workflow';

import { env, features } from '../../config/env';
import { logger } from '../../core/logger';
import { Subscription } from '../subscriptions/subscription.model';

let client: Client | undefined;

const upstash = () =>
  (client ??= new Client({
    baseUrl: env.QSTASH_URL!,
    token: env.QSTASH_TOKEN!,
  }));

type Target = {
  id: string;
  renewalDate: Date;
};

export async function scheduleReminders(sub: Target) {
  if (!features.reminders) return;

  try {
    const { workflowRunId } = await upstash().trigger({
      url: env.SERVER_URL + '/api/v1/workflows/reminders',
      body: {
        subscriptionId: sub.id,
        renewalDate: sub.renewalDate.toISOString(),
      },
    });

    await Subscription.updateOne(
      { _id: sub.id },
      { $set: { workflowRunId } },
    );
  } catch (err) {
    logger.error(
      { err, subscriptionId: sub.id },
      'could not schedule reminders',
    );
  }
}

export async function cancelReminders(runId?: string | null) {
  if (!runId || !features.reminders) return;

  try {
    await upstash().cancel(runId);
  } catch (err) {
    logger.warn({ err, runId }, 'could not cancel reminder run');
  }
}

export async function rescheduleReminders(
  sub: Target,
  oldRunId?: string | null,
) {
  await scheduleReminders(sub);
  await cancelReminders(oldRunId);
}