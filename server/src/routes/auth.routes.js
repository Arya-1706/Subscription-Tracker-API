import {Router} from 'express';

import { signIn, signUp, signOut } from '../controllers/auth.controller.js';

import { authLimiter } from '../middlewares/rate-limit.middleware.js';

const authRouter = Router();

authRouter.post('/sign-in', authLimiter, signIn);
authRouter.post('/sign-up', authLimiter, signUp);
authRouter.post('/sign-out', signOut);

export default authRouter;

