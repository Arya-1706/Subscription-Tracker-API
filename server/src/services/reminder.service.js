import dayjs from 'dayjs';
import Subscription from '../models/subscription.model.js';
import { sendreminderEmail } from '../utils/send-email.js';

const REMINDERS = [7, 5, 2, 1];

export const processSubscriptionReminders = async (
    context,
    subscriptionId
) => {
    const subscription = await fetchSubscription(
        context,
        subscriptionId
    );

    if (!subscription || subscription.status !== 'active') {
        return;
    }

    const renewalDate = dayjs(subscription.renewalDate);

    if (renewalDate.isBefore(dayjs())) {
        console.log(
            `Renewal date has passed for subscription ${subscription._id}.`
        );
        return;
    }

    for (const daysBefore of REMINDERS) {
        const reminderDate = renewalDate
            .clone()
            .subtract(daysBefore, 'day');

        if (reminderDate.isAfter(dayjs())) {
            await sleepUntilReminder(
                context,
                `Reminder ${daysBefore} days before`,
                reminderDate
            );
        }

        if (dayjs().isSame(reminderDate, 'day')) {
            await triggerReminder(
                context,
                `${daysBefore} days before reminder`,
                subscription
            );
        }
    }
};

const fetchSubscription = async (context, subscriptionId) => {
    return await context.run('get subscription', async () => {
        return await Subscription
            .findById(subscriptionId)
            .populate('user', 'name email')
            .lean();
    });
};

const sleepUntilReminder = async (context, label, date) => {
    console.log(`Sleeping until ${label} at ${date}`);

    await context.sleepUntil(label, date.toDate());
};

const triggerReminder = async (context, label, subscription) => {
    return await context.run(label, async () => {
        console.log(`Triggering ${label} reminder.`);

        await sendreminderEmail({
            to: subscription.user.email,
            type: label,
            subscription,
        });
    });
};