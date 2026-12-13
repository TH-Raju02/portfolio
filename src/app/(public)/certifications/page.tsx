import { SectionPage } from '@/components/sections/section-page';
import { SECTION_REGISTRY } from '@/components/sections/registry';
import { pageMetadata } from '@/lib/seo';
import { getProfile, isSectionEnabled } from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('Certifications & Achievements', `Certifications, training and achievements of ${p.name}.`, '/certifications');
}

export default async function Page() {
  const showAchievements = await isSectionEnabled('achievements');
  return (
    <>
      <SectionPage sectionKey="certifications" />
      {showAchievements && (await SECTION_REGISTRY.achievements({ title: 'Achievements' }))}
    </>
  );
}
