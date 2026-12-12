import dayjs from 'dayjs';

import Subscription from '../models/subscription.model.js';

import {
    cancelReminderWorkflow,
    startReminderWorkflow,
    rescheduleReminderWorkflow,
} from './workflow.service.js';


// Calculate the next renewal date based on subscription frequency
export const nextRenewalDate = (startDate, frequency) => {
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

    return dayjs(startDate).add(1, unit).toDate();
};


// CREATE SUBSCRIPTION
export const createSubscriptionService = async (subscriptionData, userId) => {
    const renewalDate =
        subscriptionData.renewalDate ||
        nextRenewalDate(
            subscriptionData.startDate,
            subscriptionData.frequency
        );

    const subscription = await Subscription.create({
        ...subscriptionData,
        renewalDate,
        user: userId,
    });

    // Start reminder workflow after creating the subscription.
    // Workflow failure should not undo subscription creation.
    try {
        await startReminderWorkflow(subscription);
    } catch (error) {
        console.error('Failed to schedule subscription reminders:', error);
    }

    return subscription;
};


// GET USER SUBSCRIPTIONS
export const getUserSubscriptionsService = async (userId, filters = {}) => {
    const query = { user: userId };

    if (filters.status) {
        query.status = filters.status;
    }

    if (filters.category) {
        query.category = filters.category;
    }

    return await Subscription.find(query).sort({
        renewalDate: 1,
    });
};


// GET UPCOMING RENEWALS
export const getUpcomingRenewalsService = async (userId, days = 30) => {
    const today = dayjs().toDate();
    const upcomingDate = dayjs().add(days, 'day').toDate();

    return await Subscription.find({
        user: userId,
        status: 'active',
        renewalDate: {
            $gte: today,
            $lte: upcomingDate,
        },
    }).sort({
        renewalDate: 1,
    });
};


// GET SUBSCRIPTION SUMMARY
export const getSubscriptionSummaryService = async (userId) => {
    const summary = await Subscription.aggregate([
        {
            $match: {
                user: userId,
                status: 'active',
            },
        },
        {
            $addFields: {
                monthlyCost: {
                    $switch: {
                        branches: [
                            {
                                case: { $eq: ['$frequency', 'daily'] },
                                then: { $multiply: ['$price', 30] },
                            },
                            {
                                case: { $eq: ['$frequency', 'weekly'] },
                                then: { $multiply: ['$price', 4.345] },
                            },
                            {
                                case: { $eq: ['$frequency', 'monthly'] },
                                then: '$price',
                            },
                            {
                                case: { $eq: ['$frequency', 'yearly'] },
                                then: { $divide: ['$price', 12] },
                            },
                        ],
                        default: 0,
                    },
                },
            },
        },
        {
            $group: {
                _id: '$category',
                monthlySpend: { $sum: '$monthlyCost' },
                yearlySpend: {
                    $sum: { $multiply: ['$monthlyCost', 12] },
                },
                subscriptionCount: { $sum: 1 },
            },
        },
        {
            $sort: {
                monthlySpend: -1,
            },
        },
    ]);

    return summary;
};


// GET SUBSCRIPTION BY ID
export const getSubscriptionByIdService = async (subscriptionId, userId) => {
    const subscription = await Subscription.findOne({
        _id: subscriptionId,
        user: userId,
    });

    if (!subscription) {
        const error = new Error('Subscription not found');
        error.statusCode = 404;
        throw error;
    }

    return subscription;
};


// UPDATE SUBSCRIPTION
export const updateSubscriptionService = async (
    subscriptionId,
    userId,
    updateData
) => {
    const subscription = await Subscription.findOne({
        _id: subscriptionId,
        user: userId,
    });

    if (!subscription) {
        const error = new Error('Subscription not found');
        error.statusCode = 404;
        throw error;
    }

    const previousStatus = subscription.status;
    const previousRenewalDate = subscription.renewalDate;

    // Recalculate renewal date if start date or frequency changes.
    if (updateData.startDate || updateData.frequency) {
        const startDate =
            updateData.startDate || subscription.startDate;

        const frequency =
            updateData.frequency || subscription.frequency;

        if (!updateData.renewalDate) {
            updateData.renewalDate = nextRenewalDate(
                startDate,
                frequency
            );
        }
    }

    // Apply and validate updates.
    subscription.set(updateData);
    const updatedSubscription = await subscription.save();

    const renewalDateChanged = !dayjs(previousRenewalDate).isSame(
        updatedSubscription.renewalDate
    );

    // Keep the reminder workflow in sync with the subscription.
    try {
        if (updatedSubscription.status !== 'active') {
            // Cancel reminders if subscription is paused or canceled.
            await cancelReminderWorkflow(updatedSubscription);
        } else if (previousStatus !== 'active') {
            // Start a new workflow when subscription becomes active.
            await startReminderWorkflow(updatedSubscription);
        } else if (renewalDateChanged) {
            // Reschedule reminders if renewal date has changed.
            await rescheduleReminderWorkflow(updatedSubscription);
        }
    } catch (error) {
        console.error(
            'Failed to update subscription reminder workflow:',
            error
        );
    }

    return updatedSubscription;
};


// CANCEL SUBSCRIPTION
export const cancelSubscriptionService = async (subscriptionId, userId) => {
    const subscription = await Subscription.findOne({
        _id: subscriptionId,
        user: userId,
    });

    if (!subscription) {
        const error = new Error('Subscription not found');
        error.statusCode = 404;
        throw error;
    }

    subscription.status = 'canceled';

    const canceledSubscription = await subscription.save();

    try {
        await cancelReminderWorkflow(canceledSubscription);
    } catch (error) {
        console.error(
            'Failed to cancel subscription reminder workflow:',
            error
        );
    }

    return canceledSubscription;
};

export const deleteSubscriptionService = async (subscriptionId, userId) => {
    const subscription = await Subscription.findOne({
        _id: subscriptionId,
        user: userId,
    });

    if (!subscription) {
        const error = new Error('Subscription not found');
        error.statusCode = 404;
        throw error;
    }

    // Cancel the associated reminder workflow first
    await cancelReminderWorkflow(subscription);

    // Delete the subscription from MongoDB
    await Subscription.deleteOne({
        _id: subscriptionId,
        user: userId,
    });

    return subscription;
};