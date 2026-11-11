import { createRequire } from 'module';
import { processSubscriptionReminders } from '../services/reminder.service.js';

const require = createRequire(import.meta.url);
const { serve } = require('@upstash/workflow/express');

export const sendReminders = serve(async (context) => {
    const { subscriptionId } = context.requestPayload;

    await processSubscriptionReminders(
        context,
        subscriptionId
    );
});