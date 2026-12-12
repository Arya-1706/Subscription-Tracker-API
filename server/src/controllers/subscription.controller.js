import {
    createSubscriptionService,
    getUserSubscriptionsService,
    getUpcomingRenewalsService,
    getSubscriptionSummaryService,
    getSubscriptionByIdService,
    updateSubscriptionService,
    cancelSubscriptionService,
    deleteSubscriptionService,
} from '../services/subscription.service.js';

export const createSubscription = async (req, res, next) => {
    try {
        const subscription = await createSubscriptionService(
            req.body,
            req.user._id
        );

        res.status(201).json({
            success: true,
            data: subscription,
        });
    } catch (error) {
        next(error);
    }
};

export const getUserSubscriptions = async (req, res, next) => {
    try {
        const subscriptions = await getUserSubscriptionsService(
            req.user._id,
            {
                status: req.query.status,
                category: req.query.category,
            }
        );

        res.status(200).json({
            success: true,
            data: subscriptions,
        });
    } catch (error) {
        next(error);
    }
};

export const getUpcomingRenewals = async (req, res, next) => {
    try {
        const days = Number(req.query.days) || 30;

        const subscriptions = await getUpcomingRenewalsService(
            req.user._id,
            days
        );

        res.status(200).json({
            success: true,
            data: subscriptions,
        });
    } catch (error) {
        next(error);
    }
};

export const getSubscriptionSummary = async (req, res, next) => {
    try {
        const summary = await getSubscriptionSummaryService(req.user._id);

        res.status(200).json({
            success: true,
            data: summary,
        });
    } catch (error) {
        next(error);
    }
};

export const getSubscriptionById = async (req, res, next) => {
    try {
        const subscription = await getSubscriptionByIdService(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            data: subscription,
        });
    } catch (error) {
        next(error);
    }
};

export const updateSubscription = async (req, res, next) => {
    try {
        const updatedSubscription = await updateSubscriptionService(
            req.params.id,
            req.user._id,
            req.body
        );

        res.status(200).json({
            success: true,
            data: updatedSubscription,
        });
    } catch (error) {
        next(error);
    }
};

export const cancelSubscription = async (req, res, next) => {
    try {
        const subscription = await cancelSubscriptionService(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            data: subscription,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteSubscription = async (req, res, next) => {
    try {
        await deleteSubscriptionService(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: 'Subscription deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};