import { ImageRefMongoSchema } from '@/lib/database/schema-helpers';
import { createSingletonModel, createSingletonRepository } from '@/lib/crud/singleton-repository';
import { SECTION_KEYS } from '@/config/sections';
import type { Settings } from './settings.schema';

export const SettingsModel = createSingletonModel('WebsiteSettings', {
  siteTitle: { type: String, required: true, maxlength: 80 },
  tagline: { type: String, default: '' },
  seoDescription: { type: String, default: '' },
  keywords: { type: [String], default: [] },
  ogImage: { type: ImageRefMongoSchema, default: null },
  favicon: { type: ImageRefMongoSchema, default: null },
  defaultTheme: { type: String, enum: ['dark', 'light'], default: 'dark' },
  accentColor: { type: String, default: '#3b82f6' },
  secondaryColor: { type: String, default: '#a855f7' },
  footerText: { type: String, default: '' },
  loadingScreen: { type: Boolean, default: true },
  customCursor: { type: Boolean, default: true },
  heroEffects: { type: Boolean, default: true },
  sections: {
    type: [
      {
        key: { type: String, enum: SECTION_KEYS, required: true },
        enabled: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
        title: { type: String, default: '' },
        _id: false,
      },
    ],
    default: [],
  },
});

export const settingsRepository = createSingletonRepository<Settings>(SettingsModel);
