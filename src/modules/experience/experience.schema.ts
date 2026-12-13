import { z } from 'zod';
import {
  collectionBase,
  longText,
  monthString,
  optionalImage,
  requiredText,
  safeUrl,
  shortText,
  stringList,
} from '@/lib/validation/common';
import type { BaseItem } from '@/lib/crud/collection-repository';

export const EMPLOYMENT_TYPES = ['', 'Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'] as const;

export const RoleSchema = z
  .object({
    title: requiredText(120, 'Job title'),
    employmentType: z.enum(EMPLOYMENT_TYPES).default(''),
    start: monthString.refine((v) => v !== '', 'Start month is required'),
    end: monthString.default(''),
    current: z.boolean().default(false),
    summary: longText(1000).default(''),
    responsibilities: stringList(20, 400).default([]),
    achievements: stringList(20, 400).default([]),
    technologies: stringList(30, 60).default([]),
  })
  .refine((r) => r.current || r.end === '' || r.end >= r.start, { path: ['end'], message: 'End must be after start' });

export const ExperienceSchema = z.object({
  company: requiredText(120, 'Company'),
  companyNote: shortText(160).default(''),
  companyLogo: optionalImage,
  website: safeUrl.default(''),
  location: shortText(120).default(''),
  roles: z.array(RoleSchema).min(1, 'Add at least one role').max(15),
  ...collectionBase,
});

export type ExperienceInput = z.input<typeof ExperienceSchema>;
export type ExperienceData = z.output<typeof ExperienceSchema>;
export type Role = z.output<typeof RoleSchema>;
export type ExperienceItem = ExperienceData & BaseItem;
