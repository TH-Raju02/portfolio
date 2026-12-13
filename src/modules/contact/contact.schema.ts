import { z } from 'zod';
import { longText, requiredText, shortText } from '@/lib/validation/common';

export const ContactSchema = z.object({
  name: requiredText(100, 'Name').refine((v) => v.length >= 2, 'Name is too short'),
  email: z.email('Enter a valid email').max(254),
  subject: shortText(160).default(''),
  message: longText(5000).refine((v) => v.length >= 10, 'Message must be at least 10 characters'),
  /** Honeypot: real users never fill this hidden field. */
  website: z.string().max(200).optional().default(''),
  /** Milliseconds since the form was rendered (bots submit instantly). */
  elapsedMs: z.coerce.number().int().min(0).optional().default(0),
});

export type ContactInput = z.input<typeof ContactSchema>;

export type ContactMessageItem = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
};
