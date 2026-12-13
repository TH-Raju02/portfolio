import { SectionPage } from '@/components/sections/section-page';
import { pageMetadata } from '@/lib/seo';
import { getProfile } from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('Skills', `Technical skills and expertise of ${p.name}: ${p.keySkills.join(', ')}.`, '/skills');
}

export default function Page() {
  return <SectionPage sectionKey="skills" />;
}
