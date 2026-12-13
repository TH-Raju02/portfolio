import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { draftMode } from 'next/headers';
import { getCurrentSession } from '@/lib/auth/session';
import { TAGS } from '@/lib/cache/tags';
import { logError } from '@/lib/security/redact';
import { defaultSections, SECTION_DEFAULTS, SECTION_KEYS, type SectionKey } from '@/config/sections';
import { experienceRepository } from '@/modules/experience/experience.repository';
import { educationRepository } from '@/modules/education/education.repository';
import { projectRepository } from '@/modules/projects/project.repository';
import { skillRepository } from '@/modules/skills/skill.repository';
import { certificationRepository } from '@/modules/certifications/certification.repository';
import { achievementRepository } from '@/modules/achievements/achievement.repository';
import { serviceRepository } from '@/modules/services/service.repository';
import { socialRepository } from '@/modules/social/social.repository';
import { profileRepository } from '@/modules/profile/profile.repository';
import { settingsRepository } from '@/modules/settings/settings.repository';
import { resumeRepository } from '@/modules/resume/resume.repository';
import type { Profile } from '@/modules/profile/profile.schema';
import type { SectionConfig, Settings } from '@/modules/settings/settings.schema';

const REVALIDATE = 3600; // safety net; admin mutations expire tags immediately

export const FALLBACK_PROFILE: Profile = {
  name: 'Portfolio',
  headline: 'Set up your profile in the admin dashboard',
  currentStatus: '',
  intro: '',
  bio: '',
  philosophy: '',
  objectives: '',
  interests: [],
  strengths: [],
  keySkills: [],
  location: '',
  email: '',
  phone: '',
  whatsapp: { number: '', message: '', floatingButton: false },
  availability: { status: 'open', label: '' },
  languages: [],
  avatar: null,
  cover: null,
  yearsOfExperience: '',
};

export const FALLBACK_SETTINGS: Settings = {
  siteTitle: 'Portfolio',
  tagline: '',
  seoDescription: '',
  keywords: [],
  ogImage: null,
  favicon: null,
  defaultTheme: 'dark',
  accentColor: '#3b82f6',
  secondaryColor: '#a855f7',
  footerText: '',
  loadingScreen: true,
  customCursor: true,
  heroEffects: true,
  sections: defaultSections(),
};

/** Drafts are shown only when preview mode is on AND the request carries a valid admin session. */
export const isPreview = cache(async (): Promise<boolean> => {
  if (!(await draftMode()).isEnabled) return false;
  return Boolean(await getCurrentSession());
});

/** Wraps a loader: cached + tagged for visitors; fresh and draft-inclusive in admin preview mode. */
function loader<T>(name: string, tag: string, load: (includeDrafts: boolean) => Promise<T>, fallback: T) {
  const cached = unstable_cache(() => load(false), [`content:${name}`], { tags: [tag], revalidate: REVALIDATE });
  return cache(async (): Promise<T> => {
    try {
      const preview = await isPreview();
      return preview ? await load(true) : await cached();
    } catch (err) {
      logError(`content.${name}`, err);
      return fallback;
    }
  });
}

export const getProfile = loader('profile', TAGS.profile, async () => (await profileRepository.get()) ?? FALLBACK_PROFILE, FALLBACK_PROFILE);

export const getSettings = loader(
  'settings',
  TAGS.settings,
  async () => {
    const s = await settingsRepository.get();
    if (!s) return FALLBACK_SETTINGS;
    return { ...FALLBACK_SETTINGS, ...s, sections: normalizeSections(s.sections) };
  },
  FALLBACK_SETTINGS,
);

export const getExperience = loader('experience', TAGS.experience, (d) => experienceRepository.list({ includeDrafts: d }), []);
export const getEducation = loader('education', TAGS.education, (d) => educationRepository.list({ includeDrafts: d }), []);
export const getProjects = loader('projects', TAGS.projects, (d) => projectRepository.list({ includeDrafts: d }), []);
export const getSkills = loader('skills', TAGS.skills, (d) => skillRepository.list({ includeDrafts: d }), []);
export const getCertifications = loader('certifications', TAGS.certifications, (d) => certificationRepository.list({ includeDrafts: d }), []);
export const getAchievements = loader('achievements', TAGS.achievements, (d) => achievementRepository.list({ includeDrafts: d }), []);
export const getServices = loader('services', TAGS.services, (d) => serviceRepository.list({ includeDrafts: d }), []);
export const getSocialLinks = loader('social', TAGS.social, (d) => socialRepository.list({ includeDrafts: d }), []);

export const getActiveResume = loader(
  'resume',
  TAGS.resume,
  async () => {
    const r = await resumeRepository.getActive();
    return r && r.visibility === 'public' ? { filename: r.filename, size: r.size, updatedAt: r.createdAt } : null;
  },
  null,
);

export async function getProjectBySlug(slug: string) {
  const projects = await getProjects();
  return projects.find((p) => p.slug === slug) ?? null;
}

/** Keeps only known keys, adds any newly registered sections, sorts by order. */
export function normalizeSections(sections: SectionConfig[] | undefined): SectionConfig[] {
  const known = new Map<SectionKey, SectionConfig>();
  for (const s of sections ?? []) {
    if ((SECTION_KEYS as readonly string[]).includes(s.key) && !known.has(s.key)) known.set(s.key, s);
  }
  let next = known.size;
  for (const key of SECTION_KEYS) {
    if (!known.has(key)) known.set(key, { key, enabled: true, order: next++, title: SECTION_DEFAULTS[key].title });
  }
  return [...known.values()]
    .sort((a, b) => a.order - b.order)
    .map((s) => ({ ...s, title: s.title || SECTION_DEFAULTS[s.key].title }));
}

export async function isSectionEnabled(key: SectionKey): Promise<boolean> {
  const settings = await getSettings();
  return settings.sections.find((s) => s.key === key)?.enabled ?? true;
}
