import { Router } from 'express';

import { getUser } from '../controllers/user.controller.js';
import authorize from '../middlewares/auth.middleware.js';

const userRouter = Router();

// Get the currently authenticated user's profile.
userRouter.get('/me', authorize, getUser);

export default userRouter;