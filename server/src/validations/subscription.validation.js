import { z } from 'zod';

export const createSubscriptionSchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(100),

    price: z.coerce.number()
        .min(0),

    currency: z.enum([
        'USD', 'EUR', 'GBP', 'JPY', 'AUD',
        'CAD', 'CHF', 'CNY', 'SEK', 'NZD', 'INR',
    ]).default('USD'),

    frequency: z.enum([
        'daily', 'weekly', 'monthly', 'yearly',
    ]),

    category: z.enum([
        'entertainment',
        'productivity',
        'education',
        'health',
        'other',
    ]),

    paymentMethod: z.enum([
        'credit card',
        'debit card',
        'paypal',
        'bank transfer',
        'other',
    ]),

    startDate: z.coerce.date(),

    renewalDate: z.coerce.date().optional(),
}).strict().refine(
    data => !data.renewalDate || data.renewalDate > data.startDate,
    {
        message: 'Renewal Date must be after Start Date.',
        path: ['renewalDate'],
    }
);


export const updateSubscriptionSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),

    price: z.coerce.number().min(0).optional(),

    currency: z.enum([
        'USD', 'EUR', 'GBP', 'JPY', 'AUD',
        'CAD', 'CHF', 'CNY', 'SEK', 'NZD', 'INR'
    ]).optional(),

    frequency: z.enum([
        'daily', 'weekly', 'monthly', 'yearly'
    ]).optional(),

    category: z.enum([
        'entertainment',
        'productivity',
        'education',
        'health',
        'other'
    ]).optional(),

    paymentMethod: z.enum([
        'credit card',
        'debit card',
        'paypal',
        'bank transfer',
        'other'
    ]).optional(),

    startDate: z.coerce.date().optional(),

    renewalDate: z.coerce.date().optional(),

}).strict()
.refine(
    (data) => Object.keys(data).length > 0,
    { message: 'At least one field must be provided.' }
)
.refine(
    (data) => (
        !data.startDate ||
        !data.renewalDate ||
        data.renewalDate > data.startDate
    ),
    {
        message: 'Renewal Date must be after Start Date.',
        path: ['renewalDate'],
    }
);
