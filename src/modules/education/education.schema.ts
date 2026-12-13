import { z } from 'zod';
import { collectionBase, optionalImage, requiredText, shortText, stringList, yearString } from '@/lib/validation/common';
import type { BaseItem } from '@/lib/crud/collection-repository';

export const EducationSchema = z.object({
  institution: requiredText(160, 'Institution'),
  degree: requiredText(160, 'Degree'),
  department: shortText(160).default(''),
  location: shortText(120).default(''),
  startYear: yearString.default(''),
  endYear: yearString.default(''),
  expectedGraduation: shortText(40).default(''),
  inProgress: z.boolean().default(false),
  result: shortText(80).default(''),
  achievements: stringList(15, 300).default([]),
  coursework: stringList(30, 100).default([]),
  logo: optionalImage,
  ...collectionBase,
});

export type EducationInput = z.input<typeof EducationSchema>;
export type EducationData = z.output<typeof EducationSchema>;
export type EducationItem = EducationData & BaseItem;
