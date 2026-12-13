/** Cache tags for public content. Admin mutations expire the matching tag via updateTag(). */
export const TAGS = {
  profile: 'content:profile',
  settings: 'content:settings',
  experience: 'content:experience',
  education: 'content:education',
  projects: 'content:projects',
  skills: 'content:skills',
  certifications: 'content:certifications',
  achievements: 'content:achievements',
  services: 'content:services',
  social: 'content:social',
  resume: 'content:resume',
} as const;

export type CacheTag = (typeof TAGS)[keyof typeof TAGS];
