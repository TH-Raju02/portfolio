import { notFound } from 'next/navigation';
import type { SectionKey } from '@/config/sections';
import { getSettings } from '@/modules/content/content.service';
import { SECTION_REGISTRY } from './registry';

/** Renders a single registered section as a standalone page; 404 when the section is disabled. */
export async function SectionPage({ sectionKey }: { sectionKey: SectionKey }) {
  const settings = await getSettings();
  const config = settings.sections.find((s) => s.key === sectionKey);
  if (config && !config.enabled) notFound();
  const Render = SECTION_REGISTRY[sectionKey];
  return <>{await Render({ title: config?.title ?? sectionKey, asPage: true })}</>;
}
