import {Router} from 'express';
import authorize from '../middlewares/auth.middleware.js';
import {

    createSubscription,
    getUserSubscriptions,
    getUpcomingRenewals,
    getSubscriptionSummary,
    getSubscriptionById,
    updateSubscription,
    cancelSubscription

    } from '../controllers/subscription.controller.js';
import validate from '../middlewares/validate.middleware.js';
import { 
    createSubscriptionSchema,
    updateSubscriptionSchema
} from '../validations/subscription.validation.js';

const subscriptionRouter = Router();

subscriptionRouter.get('/', authorize, getUserSubscriptions);

subscriptionRouter.get('/upcoming-renewals', authorize, getUpcomingRenewals);

subscriptionRouter.get('/summary', authorize, getSubscriptionSummary);

subscriptionRouter.get('/:id', authorize, getSubscriptionById);


subscriptionRouter.post(
    '/',
    authorize,
    validate(createSubscriptionSchema), createSubscription
);

subscriptionRouter.put(
    '/:id',
    authorize,
    validate(updateSubscriptionSchema),
    updateSubscription
);


subscriptionRouter.delete('/:id', authorize, (req, res) => res.send({ 'title': 'Delete Subscription' }));

subscriptionRouter.put('/:id/cancel', authorize, cancelSubscription);

export default subscriptionRouter;


