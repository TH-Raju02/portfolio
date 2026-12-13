import { z } from 'zod';

export const passwordPolicy = z
  .string()
  .min(12, 'Use at least 12 characters')
  .max(128, 'Use at most 128 characters')
  .refine((v) => /[a-z]/.test(v) && /[A-Z]/.test(v), 'Mix upper- and lower-case letters')
  .refine((v) => /\d/.test(v), 'Include at least one number')
  .refine((v) => /[^A-Za-z0-9]/.test(v), 'Include at least one symbol');

/** Trimmed and lower-cased before validation, so pasted addresses with stray spaces still work. */
const ownerEmail = z.preprocess((v) => (typeof v === 'string' ? v.trim().toLowerCase() : v), z.email('Enter a valid email').max(254));

export const LoginSchema = z.object({
  email: ownerEmail,
  password: z.string().min(1, 'Password is required').max(128),
});

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required').max(128),
    newPassword: passwordPolicy,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ['newPassword'],
    message: 'New password must be different',
  });

export const ForgotPasswordSchema = z.object({
  email: ownerEmail,
});

export const ResetPasswordSchema = z
  .object({
    token: z.string().min(20).max(200),
    newPassword: passwordPolicy,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });

export type LoginInput = z.input<typeof LoginSchema>;
export type ChangePasswordInput = z.input<typeof ChangePasswordSchema>;
export type ForgotPasswordInput = z.input<typeof ForgotPasswordSchema>;
export type ResetPasswordInput = z.input<typeof ResetPasswordSchema>;
