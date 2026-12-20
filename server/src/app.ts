import express, { Router } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import passport from './lib/passport';

import { env } from './config/env';
import { requestLogger } from './middlewares/requestLogger';
import { noStore, dbReady } from './middlewares/common';
import { notFound, errorHandler } from './middlewares/error';
import { pingDB } from './db/connect';

import authRouter from './modules/auth/auth.routes';
import oauthRouter from './modules/auth/oauth.routes';
import usersRouter from './modules/users/users.routes';
import subscriptionsRouter from './modules/subscriptions/subscriptions.routes';
import { remindersWorkflow } from './modules/reminders/reminders.workflow';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(requestLogger);
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.use(passport.initialize());

  const api = Router();

  api.use(noStore);
  api.get('/health', (_req, res) => res.json({ ok: true }));
  api.use(dbReady);

  api.get('/health/ready', async (_req, res) => {
    await pingDB();
    res.json({ ok: true });
  });

  api.use('/auth', authRouter);
  api.use('/auth', oauthRouter);
  api.use('/users', usersRouter);
  api.use('/subscriptions', subscriptionsRouter);
  
  // QStash workflow endpoint — signature verified by Upstash.
  api.use('/workflows/reminders', remindersWorkflow);

  app.use('/api/v1', api);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}