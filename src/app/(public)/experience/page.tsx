import { SectionPage } from '@/components/sections/section-page';
import { pageMetadata } from '@/lib/seo';
import { getProfile } from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('Experience', `Professional experience and career timeline of ${p.name}, ${p.headline}.`, '/experience');
}

export default function Page() {
  return <SectionPage sectionKey="experience" />;
}
