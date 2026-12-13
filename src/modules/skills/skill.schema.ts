import { z } from 'zod';
import { collectionBase, requiredText, shortText } from '@/lib/validation/common';
import type { BaseItem } from '@/lib/crud/collection-repository';

export const SKILL_CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Full-Stack Development',
  'Database Management',
  'Software Architecture',
  'Project Management',
  'Team Leadership',
  'Business Operations',
  'Communication',
  'Problem Solving',
  'Other',
] as const;

export const PROFICIENCY_LABELS = ['', 'Familiar', 'Intermediate', 'Advanced', 'Expert'] as const;

export const SkillSchema = z.object({
  name: requiredText(60, 'Skill name'),
  category: z.enum(SKILL_CATEGORIES),
  proficiency: z.enum(PROFICIENCY_LABELS).default(''),
  note: shortText(160).default(''),
  ...collectionBase,
});

export type SkillInput = z.input<typeof SkillSchema>;
export type SkillData = z.output<typeof SkillSchema>;
export type SkillItem = SkillData & BaseItem;
