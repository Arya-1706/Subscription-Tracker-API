import { serve } from '@upstash/workflow/express';

import { processSubscriptionReminders } from '../services/reminder.service.js';

export const sendReminders = serve(async (context) => {
    const { subscriptionId, renewalDate } = context.requestPayload;

    await processSubscriptionReminders(
        context,
        subscriptionId,
        renewalDate
    );
});