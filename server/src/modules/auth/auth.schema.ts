import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));

const newPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine((p) => Buffer.byteLength(p) <= 72, 'Password is too long');

export const signUpBody = z.strictObject({
  name: z.string().trim().min(2).max(50),
  email,
  password: newPassword,
});

export const signInBody = z.strictObject({
  email,
  password: z.string().min(1).max(200),
});

export type SignUpBody = z.infer<typeof signUpBody>;
export type SignInBody = z.infer<typeof signInBody>;