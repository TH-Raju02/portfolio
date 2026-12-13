import { headers } from 'next/headers';
import { SECTION_REGISTRY } from '@/components/sections/registry';
import { personJsonLd } from '@/lib/seo';
import { safeJsonLd } from '@/lib/utils';
import {
  getEducation,
  getExperience,
  getProfile,
  getSettings,
  getSkills,
  getSocialLinks,
} from '@/modules/content/content.service';

export default async function HomePage() {
  const [settings, profile, socials, experience, education, skills, nonce] = await Promise.all([
    getSettings(),
    getProfile(),
    getSocialLinks(),
    getExperience(),
    getEducation(),
    getSkills(),
    headers().then((h) => h.get('x-nonce') ?? undefined),
  ]);

  const sections = settings.sections.filter((s) => s.enabled);
  // Render all enabled sections concurrently; order follows the admin-defined ordering.
  const rendered = await Promise.all(
    sections.map((s, i) => SECTION_REGISTRY[s.key]({ title: s.title, index: s.key === 'hero' ? undefined : i })),
  );

  const jsonLd = personJsonLd(profile, socials, experience, education, skills.map((s) => s.name));

  return (
    <>
      <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      {rendered.map((node, i) => (
        <div key={sections[i]!.key}>{node}</div>
      ))}
    </>
  );
}
