import { SectionPage } from '@/components/sections/section-page';
import { pageMetadata } from '@/lib/seo';
import { getProfile } from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('About', p.intro || `About ${p.name} — ${p.headline}`, '/about');
}

export default function Page() {
  return <SectionPage sectionKey="about" />;
}
