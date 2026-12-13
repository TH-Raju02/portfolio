import { z } from 'zod';
import {
  collectionBase,
  ImageRefSchema,
  longText,
  optionalImage,
  requiredText,
  safeUrl,
  shortText,
  stringList,
} from '@/lib/validation/common';
import type { BaseItem } from '@/lib/crud/collection-repository';

export const ProjectSchema = z.object({
  name: requiredText(120, 'Project name'),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes')
    .max(80),
  summary: requiredText(300, 'Summary'),
  description: longText(6000).default(''),
  category: requiredText(60, 'Category'),
  technologies: stringList(30, 60).default([]),
  role: shortText(200).default(''),
  challenges: longText(3000).default(''),
  solutions: longText(3000).default(''),
  results: longText(3000).default(''),
  thumbnail: optionalImage,
  screenshots: z.array(ImageRefSchema).max(12).default([]),
  liveUrl: safeUrl.default(''),
  githubUrl: safeUrl.default(''),
  year: shortText(10).default(''),
  featured: z.boolean().default(false),
  ...collectionBase,
});

export type ProjectInput = z.input<typeof ProjectSchema>;
export type ProjectData = z.output<typeof ProjectSchema>;
export type ProjectItem = ProjectData & BaseItem;
