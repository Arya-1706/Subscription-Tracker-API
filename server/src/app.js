import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';

import { env } from './config/env.js';
import { connectDB } from './db/mongodb.js';

import userRouter from './routes/user.routes.js';
import authRouter from './routes/auth.routes.js';
import subscriptionRouter from './routes/subscription.routes.js';
import workflowRouter from './routes/workflow.routes.js';

import errorMiddleware from './middlewares/error.middleware.js';
import { globalLimiter } from './middlewares/rate-limit.middleware.js';
import sanitize from './middlewares/sanitize.middleware.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

// Connect to MongoDB.
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

// Parse incoming requests.
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Workflow endpoint: called directly by Upstash.
app.use('/api/v1/workflows', workflowRouter);

// CORS for regular client requests.
app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true,
}));

// Rate limiting for regular API requests.
app.use(globalLimiter);

// Sanitize regular API request bodies.
app.use(sanitize);

// Health check.
app.get('/api/v1/health', (req, res) => {
    res.status(200).json({ ok: true });
});

// Regular API routes.
app.use('/api/v1/users', userRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);

// Root endpoint.
app.get('/', (req, res) => {
    res.send('Welcome to the Subscription Tracking API!');
});

// 404 handler.
app.use((req, res, next) => {
    const error = new Error(`Route not found: ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});

// Error handling middleware (must be last).
app.use(errorMiddleware);

export default app;