import Subscription from '../models/subscription.model.js';
import { workflowClient } from '../config/upstash.js';
import { SERVER_URL } from '../config/env.js';

export const createSubscriptionService = async (subscriptionData, userId) => {
    const subscription = await Subscription.create({
        ...subscriptionData,
        user: userId
    });

    await workflowClient.trigger({
        url: `${SERVER_URL}/api/v1/workflows/subscription/reminder`,
        body: {
            subscriptionId: subscription._id
        },
        headers: {
            'content-type': 'application/json'
        },
        retries: 0,
    });

    return subscription;
};

export const getUserSubscriptionsService = async (userId) => {
    return await Subscription.find({ user: userId });
};