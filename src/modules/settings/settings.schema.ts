import { z } from 'zod';
import { SECTION_KEYS } from '@/config/sections';
import { hexColor, longText, optionalImage, requiredText, shortText, stringList } from '@/lib/validation/common';

export const SectionConfigSchema = z.object({
  key: z.enum(SECTION_KEYS),
  enabled: z.boolean(),
  order: z.number().int().min(0).max(100),
  title: shortText(60).default(''),
});

export const SettingsSchema = z.object({
  siteTitle: requiredText(80, 'Site title'),
  tagline: shortText(160).default(''),
  seoDescription: longText(300).default(''),
  keywords: stringList(25, 50).default([]),
  ogImage: optionalImage,
  favicon: optionalImage,
  defaultTheme: z.enum(['dark', 'light']).default('dark'),
  accentColor: hexColor.default('#3b82f6'),
  secondaryColor: hexColor.default('#a855f7'),
  footerText: shortText(300).default(''),
  loadingScreen: z.boolean().default(true),
  customCursor: z.boolean().default(true),
  heroEffects: z.boolean().default(true),
});

export const SectionsUpdateSchema = z
  .array(SectionConfigSchema)
  .max(SECTION_KEYS.length)
  .refine((arr) => new Set(arr.map((s) => s.key)).size === arr.length, 'Duplicate section');

export type SettingsInput = z.input<typeof SettingsSchema>;
export type SettingsData = z.output<typeof SettingsSchema>;
export type SectionConfig = z.output<typeof SectionConfigSchema>;
export type Settings = SettingsData & { sections: SectionConfig[]; updatedAt?: string };
