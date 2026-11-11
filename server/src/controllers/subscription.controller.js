import {
    createSubscriptionService,
    getUserSubscriptionsService
} from '../services/subscription.service.js';

export const createSubscription = async (req, res, next) => {
    try {
        const subscription = await createSubscriptionService(
            req.body,
            req.user._id
        );

        res.status(201).json({
            success: true,
            data: subscription
        });

    } catch (error) {
        next(error);
    }
};

export const getUserSubscriptions = async (req, res, next) => {
    try {
        // Verify subscription ownership
        if (req.user.id !== req.params.id) {
            const error = new Error(
                'You are not the owner of this subscription'
            );
            error.status = 401;
            throw error;
        }

        const subscriptions = await getUserSubscriptionsService(
            req.params.id
        );

        res.status(200).json({
            success: true,
            data: subscriptions
        });

    } catch (error) {
        next(error);
    }
};