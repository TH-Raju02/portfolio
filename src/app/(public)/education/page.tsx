import { SectionPage } from '@/components/sections/section-page';
import { pageMetadata } from '@/lib/seo';
import { getProfile } from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('Education', `Education and academic background of ${p.name}.`, '/education');
}

export default function Page() {
  return <SectionPage sectionKey="education" />;
}
