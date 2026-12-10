import dayjs from 'dayjs';

import Subscription from '../models/subscription.model.js';
import { workflowClient } from '../config/upstash.js';
import { SERVER_URL } from '../config/env.js';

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

export const createSubscriptionService = async (subscriptionData, userId) => {
    const renewalDate =
        subscriptionData.renewalDate ||
        nextRenewalDate(subscriptionData.startDate, subscriptionData.frequency);

    const subscription = await Subscription.create({
        ...subscriptionData,
        renewalDate,
        user: userId,
    });

    await workflowClient.trigger({
        url: `${SERVER_URL}/api/v1/workflows/subscription/reminder`,
        body: {
            subscriptionId: subscription._id,
        },
        headers: {
            'content-type': 'application/json',
        },
        retries: 0,
    });

    return subscription;
};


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


export const updateSubscriptionService = async (
    subscriptionId,
    userId,
    updateData
) => {
    // Recalculate renewal date if start date or frequency changes
    if (
        updateData.startDate || updateData.frequency
    ) {
        const existingSubscription = await Subscription.findOne({
            _id: subscriptionId,
            user: userId,
        });

        if (!existingSubscription) {
            const error = new Error('Subscription not found');
            error.statusCode = 404;
            throw error;
        }

        const startDate =
            updateData.startDate || existingSubscription.startDate;

        const frequency =
            updateData.frequency || existingSubscription.frequency;

        if (!updateData.renewalDate) {
            updateData.renewalDate = nextRenewalDate(
                startDate,
                frequency
            );
        }
    }

    const updatedSubscription = await Subscription.findOneAndUpdate(
        {
            _id: subscriptionId,
            user: userId,
        },
        {
            $set: updateData,
        },
        {
            new: true,
            runValidators: true,
        }
    );

    if (!updatedSubscription) {
        const error = new Error('Subscription not found');
        error.statusCode = 404;
        throw error;
    }

    return updatedSubscription;
};


export const cancelSubscriptionService = async (subscriptionId, userId) => {
    const subscription = await Subscription.findOneAndUpdate(
        {
            _id: subscriptionId,
            user: userId,
        },
        {
            $set: { status: 'canceled' },
        },
        {
            new: true,
            runValidators: true,
        }
    );

    if (!subscription) {
        const error = new Error('Subscription not found');
        error.statusCode = 404;
        throw error;
    }

    return subscription;
};
