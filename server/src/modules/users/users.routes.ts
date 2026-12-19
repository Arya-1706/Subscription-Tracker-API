import { Router } from 'express';
import { handle, noContent } from '../../core/handle';
import { clearSessionCookie } from '../../lib/cookies';
import { authorize } from '../../middlewares/authorize';
import { deleteMeBody, updateMeBody } from './users.schema';
import * as users from './users.service';

const router = Router();

router.use(authorize); // Every route below needs a signed-in user.

router.patch(
  '/me',
  handle({ body: updateMeBody }, ({ userId, body }) =>
    users.updateMe(userId, body),
  ),
);

router.delete(
  '/me',
  handle({ body: deleteMeBody }, async ({ userId, res }) => {
    await users.deleteMe(userId);
    clearSessionCookie(res);
    return noContent();
  }),
);

export default router;