import { RateLimiterMongo } from 'rate-limiter-flexible';
import mongoose from 'mongoose';

let authRateLimiter;
let globalRateLimiter;

const getAuthRateLimiter = () => {
    if (!authRateLimiter) {
        authRateLimiter = new RateLimiterMongo({
            storeClient: mongoose.connection,
            keyPrefix: 'auth',
            points: 5,
            duration: 60,
        });
    }

    return authRateLimiter;
};

const getGlobalRateLimiter = () => {
    if (!globalRateLimiter) {
        globalRateLimiter = new RateLimiterMongo({
            storeClient: mongoose.connection,
            keyPrefix: 'global',
            points: 100,
            duration: 15 * 60,
        });
    }

    return globalRateLimiter;
};

export const authLimiter = (req, res, next) => {
    getAuthRateLimiter().consume(req.ip)
        .then(() => next())
        .catch((error) => {
            if (error?.msBeforeNext !== undefined) {
                return res.status(429).json({
                    success: false,
                    error: 'Too many attempts. Try again in a minute.',
                });
            }

            next(error);
        });
};

export const globalLimiter = (req, res, next) => {
    // Skip rate limiting for trusted QStash workflow callbacks.
    if (req.originalUrl.startsWith('/api/v1/workflows/')) {
        return next();
    }

    getGlobalRateLimiter().consume(req.ip)
        .then(() => next())
        .catch((error) => {
            if (error?.msBeforeNext !== undefined) {
                return res.status(429).json({
                    success: false,
                    error: 'Too many requests. Please try again later.',
                });
            }

            next(error);
        });
};