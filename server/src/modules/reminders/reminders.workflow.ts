import { serve } from '@upstash/workflow/express';

import { env } from '../../config/env';
import { dayjs } from '../../core/date';
import { sendMail } from '../../lib/mailer';
import { Subscription } from '../subscriptions/subscription.model';
import { nextChargeAfter } from '../subscriptions/subscriptions.calc';
import { reminderEmail } from './email.templates';
import { scheduleReminders } from './reminders.service';

interface Payload {
  subscriptionId: string;
  renewalDate: string;
}

async function load(subscriptionId: string, renewalDate: string) {
  const s = await Subscription.findById(subscriptionId)
    .populate<{ user: { name: string; email: string } | null }>(
      'user',
      'name email',
    )
    .lean();

  if (!s || !s.user) return null;
  if (s.status !== 'active') return null;

  if (s.renewalDate.getTime() !== new Date(renewalDate).getTime()) {
    return null;
  }

  return {
    name: s.name,
    price: s.price,
    currency: s.currency,
    isTrial: s.isTrial,
    userName: s.user.name,
    email: s.user.email,
  };
}

export const remindersWorkflow = serve<Payload>(async (context) => {
  const { subscriptionId, renewalDate } = context.requestPayload;
  const target = dayjs.utc(renewalDate);

  const first = await context.run('check', () =>
    load(subscriptionId, renewalDate),
  );

  if (!first) return;

  for (const daysBefore of first.isTrial ? [3, 1] : [7, 3, 1]) {
    const at = target.subtract(daysBefore, 'day').hour(env.REMINDER_HOUR_UTC);

    if (at.isBefore(dayjs())) continue;

    await context.sleepUntil('wait-' + daysBefore, at.toDate());

    await context.run('email-' + daysBefore, async () => {
      const s = await load(subscriptionId, renewalDate);

      if (!s) return;

      const mail = reminderEmail({
        ...s,
        daysBefore,
        date: target.toDate(),
        appUrl: env.CLIENT_URL + '/app',
      });

      await sendMail({ to: s.email, ...mail });
    });
  }

  await context.sleepUntil('wait-renewal', target.toDate());

  await context.run('next-cycle', async () => {
    const s = await Subscription.findOne({
      _id: subscriptionId,
      status: 'active',
      renewalDate: target.toDate(),
    });

    if (!s) return;

    if (s.isTrial) {
      s.startDate = s.renewalDate;
      s.isTrial = false;
      s.trialEndsAt = undefined;
    }

    s.renewalDate = nextChargeAfter(s.startDate, s.frequency);

    await s.save();
    await scheduleReminders(s);
  });
});