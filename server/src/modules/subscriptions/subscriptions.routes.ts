import { Router } from 'express';
import {
  created,
  handle,
  list as listReply,
  noContent,
} from '../../core/handle';
import { authorize } from '../../middlewares/authorize';
import { rateLimit } from '../../middlewares/rateLimit';
import * as svc from './subscriptions.service';
import {
  createBody,
  idParams,
  listQuery,
  monthQuery,
  updateBody,
} from './subscriptions.schema';

const router = Router();

router.use(authorize);

const writes = rateLimit({
  name: 'sub-write',
  points: 60,
  windowSec: 60,
  key: (req) => req.userId ?? req.ip ?? 'anon',
});

router.get(
  '/',
  handle({ query: listQuery }, async ({ userId, query }) => {
    const r = await svc.list(userId, query);
    return listReply(r.items, r.meta);
  }),
);

router.post(
  '/',
  writes,
  handle({ body: createBody }, async ({ userId, body }) =>
    created(await svc.create(userId, body)),
  ),
);

router.get(
  '/summary',
  handle({}, ({ userId }) => svc.summary(userId)),
);

router.get(
  '/calendar',
  handle({ query: monthQuery }, ({ userId, query }) =>
    svc.calendar(userId, query.month),
  ),
);

router.get(
  '/budget',
  handle({}, ({ userId }) => svc.budget(userId)),
);

router.get(
  '/trials',
  handle({}, ({ userId }) => svc.trials(userId)),
);

// Keep literal routes above /:id.
router.get(
  '/:id',
  handle({ params: idParams }, ({ userId, params }) =>
    svc.get(userId, params.id),
  ),
);

router.patch(
  '/:id',
  writes,
  handle({ params: idParams, body: updateBody }, ({ userId, params, body }) =>
    svc.update(userId, params.id, body),
  ),
);

router.post(
  '/:id/cancel',
  writes,
  handle({ params: idParams }, ({ userId, params }) =>
    svc.cancel(userId, params.id),
  ),
);

router.post(
  '/:id/keep-trial',
  writes,
  handle({ params: idParams }, ({ userId, params }) =>
    svc.keepTrial(userId, params.id),
  ),
);

router.delete(
  '/:id',
  writes,
  handle({ params: idParams }, async ({ userId, params }) => {
    await svc.remove(userId, params.id);
    return noContent();
  }),
);

export default router;