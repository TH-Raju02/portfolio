import { SectionPage } from '@/components/sections/section-page';
import { pageMetadata } from '@/lib/seo';
import { getProfile } from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('Services', `Services offered by ${p.name}: full-stack development, consulting and technical leadership.`, '/services');
}

export default function Page() {
  return <SectionPage sectionKey="services" />;
}
