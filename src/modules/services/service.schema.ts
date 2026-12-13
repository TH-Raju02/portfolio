import { z } from 'zod';
import { ICON_KEYS } from '@/constants/icons';
import { collectionBase, longText, requiredText, stringList } from '@/lib/validation/common';
import type { BaseItem } from '@/lib/crud/collection-repository';

export const ServiceSchema = z.object({
  title: requiredText(100, 'Title'),
  description: longText(1000).default(''),
  icon: z.enum(ICON_KEYS).default('code'),
  features: stringList(10, 120).default([]),
  ...collectionBase,
});

export type ServiceInput = z.input<typeof ServiceSchema>;
export type ServiceData = z.output<typeof ServiceSchema>;
export type ServiceItem = ServiceData & BaseItem;
