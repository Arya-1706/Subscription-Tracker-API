import type { RequestHandler } from 'express';
import { connectDB } from '../db/connect';

/** API answers are per-user, so browsers and CDNs must never cache them. */
export const noStore: RequestHandler = (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
};

export const dbReady: RequestHandler = async (_req, _res, next) => {
  await connectDB();
  next();
};