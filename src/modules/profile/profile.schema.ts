import { z } from 'zod';
import { longText, optionalImage, requiredText, shortText, stringList } from '@/lib/validation/common';

export const AVAILABILITY = ['available', 'open', 'busy', 'unavailable'] as const;

export const ProfileSchema = z.object({
  name: requiredText(100, 'Name'),
  headline: requiredText(140, 'Professional title'),
  currentStatus: shortText(200).default(''),
  intro: longText(600).default(''),
  bio: longText(5000).default(''),
  philosophy: longText(2000).default(''),
  objectives: longText(2000).default(''),
  interests: stringList(20, 100).default([]),
  strengths: stringList(20, 150).default([]),
  keySkills: stringList(12, 40).default([]),
  location: shortText(120).default(''),
  email: z.union([z.email().max(254), z.literal('')]).default(''),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{0,24}$/, 'Use digits, spaces, +, - or ()')
    .default(''),
  whatsapp: z
    .object({
      number: z
        .string()
        .trim()
        .regex(/^\+?[\d\s-]{0,20}$/, 'Use international format, e.g. +8801…')
        .default(''),
      message: shortText(500).default(''),
      floatingButton: z.boolean().default(true),
    })
    .default({ number: '', message: '', floatingButton: true }),
  availability: z
    .object({
      status: z.enum(AVAILABILITY).default('open'),
      label: shortText(120).default(''),
    })
    .default({ status: 'open', label: '' }),
  languages: z
    .array(z.object({ name: requiredText(40, 'Language'), level: shortText(120).default('') }))
    .max(10)
    .default([]),
  avatar: optionalImage,
  cover: optionalImage,
  yearsOfExperience: shortText(20).default(''),
});

export type ProfileInput = z.input<typeof ProfileSchema>;
export type ProfileData = z.output<typeof ProfileSchema>;
export type Profile = ProfileData & { updatedAt?: string };
