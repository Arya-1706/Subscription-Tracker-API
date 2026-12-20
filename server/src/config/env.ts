import { z } from 'zod';

const url = z.string().url().transform((u) => u.replace(/\/+$/, ''));
const opt = z.string().min(1).optional();

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5500),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

    DB_URI: z.string().startsWith('mongodb'),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    JWT_EXPIRES_IN_DAYS: z.coerce.number().int().min(1).max(30).default(7),

    DNS_SERVERS: z.string().optional(),

    CLIENT_URL: url,
    SERVER_URL: url.optional(),

    GOOGLE_CLIENT_ID: opt,
    GOOGLE_CLIENT_SECRET: opt,
    GITHUB_CLIENT_ID: opt,
    GITHUB_CLIENT_SECRET: opt,
    EMAIL_USER: z.string().email().optional(),
    EMAIL_PASSWORD: opt,
    QSTASH_URL: z.string().url().optional(),
    QSTASH_TOKEN: opt,
    QSTASH_CURRENT_SIGNING_KEY: opt,
    QSTASH_NEXT_SIGNING_KEY: opt,

    REMINDER_HOUR_UTC: z.coerce.number().int().min(0).max(23).default(3),
    MAX_SUBSCRIPTIONS_PER_USER: z.coerce.number().int().min(1).default(200),
  })
  .superRefine((e, ctx) => {
    const missing = (keys: (keyof typeof e)[]) =>
      keys
        .filter((k) => !e[k])
        .forEach((k) => ctx.addIssue({ code: 'custom', path: [k], message: 'Required' }));

    if (!e.GOOGLE_CLIENT_ID !== !e.GOOGLE_CLIENT_SECRET) {
      missing(['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET']);
    }

    if (!e.GITHUB_CLIENT_ID !== !e.GITHUB_CLIENT_SECRET) {
      missing(['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET']);
    }

    if (e.NODE_ENV === 'production') {
      missing([
        'SERVER_URL',
        'EMAIL_USER',
        'EMAIL_PASSWORD',
        'QSTASH_URL',
        'QSTASH_TOKEN',
        'QSTASH_CURRENT_SIGNING_KEY',
        'QSTASH_NEXT_SIGNING_KEY',
      ]);
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:\n' + z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';

export const features = {
  google: !!env.GOOGLE_CLIENT_ID,
  github: !!env.GITHUB_CLIENT_ID,
  email: !!(env.EMAIL_USER && env.EMAIL_PASSWORD),
  reminders: !!(
    env.QSTASH_URL &&
    env.QSTASH_TOKEN &&
    env.QSTASH_CURRENT_SIGNING_KEY &&
    env.QSTASH_NEXT_SIGNING_KEY &&
    env.SERVER_URL &&
    env.EMAIL_USER &&
    env.EMAIL_PASSWORD
  ),
};