import { SectionPage } from '@/components/sections/section-page';
import { pageMetadata } from '@/lib/seo';
import { getProfile } from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('Projects', `Selected projects and case studies by ${p.name}.`, '/projects');
}

export default function Page() {
  return <SectionPage sectionKey="projects" />;
}
