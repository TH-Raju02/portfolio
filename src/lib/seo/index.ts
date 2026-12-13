import type { Metadata } from 'next';
import { env } from '@/lib/env';
import type { Profile } from '@/modules/profile/profile.schema';
import type { SocialLinkItem } from '@/modules/social/social.schema';
import type { ExperienceItem } from '@/modules/experience/experience.schema';
import type { EducationItem } from '@/modules/education/education.schema';

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
    twitter: { title, description },
  };
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${env().SITE_URL.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
}

/** schema.org Person — helps search engines and recruiters' tools understand who this site is about. */
export function personJsonLd(
  profile: Profile,
  socials: SocialLinkItem[],
  experience: ExperienceItem[],
  education: EducationItem[],
  skills: string[],
) {
  const current = experience.find((e) => e.roles.some((r) => r.current));
  const currentRole = current?.roles.find((r) => r.current);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    url: absoluteUrl('/'),
    jobTitle: currentRole?.title ?? profile.headline,
    description: profile.intro || profile.headline,
    ...(profile.avatar?.url ? { image: absoluteUrl(profile.avatar.url) } : {}),
    ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
    ...(profile.location ? { address: { '@type': 'PostalAddress', addressLocality: profile.location } } : {}),
    ...(current ? { worksFor: { '@type': 'Organization', name: current.company, ...(current.website ? { url: current.website } : {}) } } : {}),
    alumniOf: education.map((e) => ({ '@type': 'EducationalOrganization', name: e.institution })),
    knowsAbout: skills.slice(0, 30),
    knowsLanguage: profile.languages.map((l) => l.name),
    sameAs: socials.map((s) => s.url),
  };
}
