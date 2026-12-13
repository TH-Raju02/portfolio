'use server';

import { updateTag } from 'next/cache';
import { adminAction, audit } from '@/lib/crud/admin-action';
import { TAGS } from '@/lib/cache/tags';
import { fail, ok, zodFieldErrors } from '@/lib/utils/action-result';
import { FALLBACK_SETTINGS } from '@/modules/content/content.service';
import { settingsRepository } from './settings.repository';
import { SectionsUpdateSchema, SettingsSchema, type Settings } from './settings.schema';

export async function updateSettings(input: unknown) {
  return adminAction<Settings>('settings.update', async () => {
    const parsed = SettingsSchema.safeParse(input);
    if (!parsed.success) return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
    const settings = await settingsRepository.upsert(parsed.data);
    updateTag(TAGS.settings);
    await audit({ kind: 'content', action: 'settings.update', entity: 'settings' });
    return ok(settings, 'Settings saved');
  });
}

export async function updateSections(input: unknown) {
  return adminAction<Settings>('settings.sections', async () => {
    const parsed = SectionsUpdateSchema.safeParse(input);
    if (!parsed.success) return fail('Invalid section configuration');
    const sections = parsed.data
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((s, i) => ({ ...s, order: i }));
    const current = await settingsRepository.get();
    // First save ever: create the document with the default general settings alongside the sections.
    const settings = await settingsRepository.upsert(current ? { sections } : { ...FALLBACK_SETTINGS, sections });
    updateTag(TAGS.settings);
    await audit({ kind: 'content', action: 'settings.sections', entity: 'settings', summary: `${sections.filter((s) => s.enabled).length} enabled` });
    return ok(settings, 'Sections updated');
  });
}
