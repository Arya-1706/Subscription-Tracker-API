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
import arcjetMiddleware from './middlewares/arcjet.middleware.js';

const app = express();

// Trust Vercel's reverse proxy.
app.set('trust proxy', 1);

// Security headers.
app.use(helmet());

// CORS configuration.
app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true,
}));

// Connect to MongoDB on demand.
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

// Arcjet protection.
app.use(arcjetMiddleware);

// Health check endpoint.
app.get('/api/v1/health', (req, res) => {
    res.status(200).json({ ok: true });
});

// API routes.
app.use('/api/v1/users', userRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);
app.use('/api/v1/workflows', workflowRouter);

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