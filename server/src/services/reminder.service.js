import dayjs from 'dayjs';

import Subscription from '../models/subscription.model.js';

import { sendreminderEmail } from '../utils/send-email.js';

import { startReminderWorkflow } from './workflow.service.js';

const REMINDERS = [7, 5, 2, 1];


// Calculate the next renewal date
const calculateNextRenewalDate = (renewalDate, frequency) => {
    const frequencyUnits = {
        daily: 'day',
        weekly: 'week',
        monthly: 'month',
        yearly: 'year',
    };

    const unit = frequencyUnits[frequency];

    if (!unit) {
        throw new Error('Invalid subscription frequency');
    }

    return dayjs(renewalDate).add(1, unit).toDate();
};


// PROCESS SUBSCRIPTION REMINDERS
export const processSubscriptionReminders = async (
    context,
    subscriptionId,
    renewalDate
) => {
    const renewal = dayjs(renewalDate);

    // Validate the renewal date received from the workflow.
    if (!renewal.isValid()) {
        throw new Error('Invalid renewal date received by workflow');
    }

    // Schedule reminders: 7, 5, 2 and 1 days before renewal.
    for (const daysBefore of REMINDERS) {
        const reminderDate = renewal.subtract(daysBefore, 'day');

        // Skip reminder dates that have already passed.
        if (reminderDate.isBefore(dayjs())) {
            continue;
        }

        // Wait until the scheduled reminder date.
        await context.sleepUntil(
            `wait-${daysBefore}`,
            reminderDate.toDate()
        );

        // Recheck subscription before sending the email.
        const shouldContinue = await context.run(
            `email-${daysBefore}`,
            async () => {
                const subscription = await Subscription.findById(
                    subscriptionId
                )
                    .populate('user', 'name email')
                    .lean();

                // Stop if subscription no longer exists or is inactive.
                if (
                    !subscription ||
                    subscription.status !== 'active' ||
                    !dayjs(subscription.renewalDate).isSame(renewal) ||
                    !subscription.user?.email
                ) {
                    return false;
                }

                // Send and await the reminder email.
                await sendreminderEmail({
                    to: subscription.user.email,
                    daysBefore,
                    subscription,
                });

                return true;
            }
        );

        // Stop the workflow if subscription is no longer eligible.
        if (!shouldContinue) {
            return;
        }
    }


    // Wait until the actual renewal date.
    await context.sleepUntil(
        'wait-renewal',
        renewal.toDate()
    );


    // Advance the subscription to its next billing cycle.
    await context.run('next-cycle', async () => {
        const subscription = await Subscription.findById(subscriptionId);

        // Verify subscription again before advancing its renewal.
        if (
            !subscription ||
            subscription.status !== 'active' ||
            !dayjs(subscription.renewalDate).isSame(renewal)
        ) {
            return;
        }

        subscription.renewalDate = calculateNextRenewalDate(
            subscription.renewalDate,
            subscription.frequency
        );

        await subscription.save();

        // Schedule reminders for the next billing cycle.
        await startReminderWorkflow(subscription);
    });
};