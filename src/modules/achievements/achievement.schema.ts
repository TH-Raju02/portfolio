import { z } from 'zod';
import { collectionBase, longText, optionalImage, requiredText, safeUrl, shortText } from '@/lib/validation/common';
import type { BaseItem } from '@/lib/crud/collection-repository';

export const AchievementSchema = z.object({
  title: requiredText(160, 'Title'),
  issuer: shortText(160).default(''),
  date: shortText(20).default(''),
  description: longText(1500).default(''),
  image: optionalImage,
  url: safeUrl.default(''),
  ...collectionBase,
});

export type AchievementInput = z.input<typeof AchievementSchema>;
export type AchievementData = z.output<typeof AchievementSchema>;
export type AchievementItem = AchievementData & BaseItem;
