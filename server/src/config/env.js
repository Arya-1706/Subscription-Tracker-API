
import dotenv from 'dotenv';
import { z } from 'zod';

// Load the environment file before validating variables.
dotenv.config({
    path: `.env.${process.env.NODE_ENV || 'development'}.local`,
});

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

    PORT: z.coerce.number().int().positive().default(5500),

    DB_URI: z.string().min(1, 'DB_URI is required'),
    SERVER_URL: z.string().url('SERVER_URL must be a valid URL'),

    JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
    JWT_EXPIRES_IN: z.string().min(1, 'JWT_EXPIRES_IN is required'),

    EMAIL_USER: z.string().email('EMAIL_USER must be a valid email'),
    EMAIL_PASSWORD: z.string().min(1, 'EMAIL_PASSWORD is required'),

    QSTASH_URL: z.string().url('QSTASH_URL must be a valid URL'),
    QSTASH_TOKEN: z.string().min(1, 'QSTASH_TOKEN is required'),

    QSTASH_CURRENT_SIGNING_KEY: z.string().optional(),
    QSTASH_NEXT_SIGNING_KEY: z.string().optional(),

    CLIENT_URL: z.string().url().optional(),

    // Temporary compatibility until Arcjet is replaced in Phase 4.
    ARCJET_KEY: z.string().optional(),
    ARCJET_ENV: z.string().optional(),

    // Optional custom DNS configuration for development.
    DNS_SERVERS: z.string().optional(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error('Invalid environment variables:');
    console.error(z.treeifyError(parsedEnv.error));
    throw new Error('Invalid environment configuration');
}

export const env = parsedEnv.data;

// Preserve existing named imports throughout the backend.
export const {
    PORT,
    NODE_ENV,
    DB_URI,
    SERVER_URL,
    JWT_SECRET,
    JWT_EXPIRES_IN,
    EMAIL_USER,
    EMAIL_PASSWORD,
    QSTASH_URL,
    QSTASH_TOKEN,
    QSTASH_CURRENT_SIGNING_KEY,
    QSTASH_NEXT_SIGNING_KEY,
    CLIENT_URL,
    ARCJET_KEY,
    ARCJET_ENV,
    DNS_SERVERS,
} = env;
