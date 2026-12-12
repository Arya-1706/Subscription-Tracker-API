import { workflowClient } from '../config/upstash.js';
import { SERVER_URL } from '../config/env.js';

const WORKFLOW_URL = `${SERVER_URL}/api/v1/workflows/subscription/reminder`;

// Start a new reminder workflow
export const startReminderWorkflow = async (subscription) => {
    const { workflowRunId } = await workflowClient.trigger({
        url: WORKFLOW_URL,
        body: {
            subscriptionId: subscription._id.toString(),
            renewalDate: subscription.renewalDate.toISOString(),
        },
        headers: {
            'content-type': 'application/json',
        },
        retries: 0,
    });

    // Save workflow ID in MongoDB
    subscription.workflowRunId = workflowRunId;
    await subscription.save();

    return workflowRunId;
};


// Cancel an existing reminder workflow
export const cancelReminderWorkflow = async (subscription) => {
    if (!subscription.workflowRunId) return;

    await workflowClient.cancel(subscription.workflowRunId);

    subscription.workflowRunId = undefined;
    await subscription.save();
};


// Cancel old workflow and schedule a new one
export const rescheduleReminderWorkflow = async (subscription) => {
    await cancelReminderWorkflow(subscription);

    return await startReminderWorkflow(subscription);
};