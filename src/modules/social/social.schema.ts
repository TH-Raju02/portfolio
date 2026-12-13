import { z } from 'zod';
import { SOCIAL_PLATFORMS } from '@/constants/icons';
import { collectionBase, safeUrl, shortText } from '@/lib/validation/common';
import type { BaseItem } from '@/lib/crud/collection-repository';

export const SocialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  label: shortText(60).default(''),
  url: safeUrl.refine((v) => v !== '', 'URL is required'),
  handle: shortText(80).default(''),
  ...collectionBase,
});

export type SocialLinkInput = z.input<typeof SocialLinkSchema>;
export type SocialLinkData = z.output<typeof SocialLinkSchema>;
export type SocialLinkItem = SocialLinkData & BaseItem;
