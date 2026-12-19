import type { Request, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { RateLimiterMongo, RateLimiterRes } from 'rate-limiter-flexible';
import { AppError } from '../core/AppError';

interface Options {
  name: string;
  points: number;
  windowSec: number;
  key?: (req: Request) => string;
}

const limiters = new Map<string, RateLimiterMongo>();

export const rateLimit =
  (o: Options): RequestHandler =>
  async (req, res, next) => {
    let limiter = limiters.get(o.name);

    if (!limiter) {
      limiter = new RateLimiterMongo({
        storeClient: mongoose.connection,
        keyPrefix: 'rl_' + o.name,
        points: o.points,
        duration: o.windowSec,
      });

      limiters.set(o.name, limiter);
    }

    try {
      await limiter.consume(o.key ? o.key(req) : (req.ip ?? 'unknown'));
    } catch (e) {
      if (e instanceof RateLimiterRes) {
        res.setHeader(
          'Retry-After',
          String(Math.ceil(e.msBeforeNext / 1000)),
        );

        throw AppError.tooMany(
          'Too many attempts. Please wait a moment and try again.',
        );
      }

      req.log.error(
        { err: e },
        'rate limiter failed, letting the request through',
      );
    }

    next();
  };