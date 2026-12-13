/**
 * Section registry (data side). The database stores only {key, enabled, order, title};
 * unknown keys are ignored, so DB content can never introduce executable behaviour.
 * The key → component map lives in src/components/sections/registry.tsx.
 */
export const SECTION_KEYS = [
  'hero',
  'about',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'services',
  'resume',
  'contact',
  'games',
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_DEFAULTS: Record<SectionKey, { title: string; path: string; nav: boolean }> = {
  hero: { title: 'Home', path: '/', nav: false },
  about: { title: 'About', path: '/about', nav: true },
  experience: { title: 'Experience', path: '/experience', nav: true },
  education: { title: 'Education', path: '/education', nav: false },
  skills: { title: 'Skills', path: '/skills', nav: true },
  projects: { title: 'Projects', path: '/projects', nav: true },
  certifications: { title: 'Certifications', path: '/certifications', nav: false },
  achievements: { title: 'Achievements', path: '/certifications#achievements', nav: false },
  services: { title: 'Services', path: '/services', nav: false },
  resume: { title: 'Resume', path: '/resume', nav: true },
  contact: { title: 'Contact', path: '/contact', nav: true },
  games: { title: 'Game Center', path: '/games', nav: true },
};

export function defaultSections() {
  return SECTION_KEYS.map((key, order) => ({ key, enabled: true, order, title: SECTION_DEFAULTS[key].title }));
}
