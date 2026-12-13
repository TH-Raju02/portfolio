import type { MetadataRoute } from 'next';
import { SECTION_DEFAULTS } from '@/config/sections';
import { GAMES } from '@/components/games/registry';
import { absoluteUrl } from '@/lib/seo';
import { getProjects, getSettings } from '@/modules/content/content.service';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);
  const enabled = new Set(settings.sections.filter((s) => s.enabled).map((s) => s.key));
  const now = new Date();

  const pages = settings.sections
    .filter((s) => s.enabled && s.key !== 'achievements')
    .map((s) => ({
      url: absoluteUrl(SECTION_DEFAULTS[s.key].path),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: s.key === 'hero' ? 1 : s.key === 'projects' || s.key === 'experience' || s.key === 'resume' ? 0.9 : 0.7,
    }));

  const projectPages = enabled.has('projects')
    ? projects.map((p) => ({ url: absoluteUrl(`/projects/${p.slug}`), lastModified: new Date(p.updatedAt), changeFrequency: 'monthly' as const, priority: 0.8 }))
    : [];

  const gamePages = enabled.has('games')
    ? GAMES.map((g) => ({ url: absoluteUrl(`/games/${g.slug}`), lastModified: now, changeFrequency: 'yearly' as const, priority: 0.3 }))
    : [];

  return [...pages, ...projectPages, ...gamePages];
}
