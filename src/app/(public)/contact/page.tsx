import { SectionPage } from '@/components/sections/section-page';
import { pageMetadata } from '@/lib/seo';
import { getProfile } from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('Contact', `Get in touch with ${p.name} by email, WhatsApp or the contact form.`, '/contact');
}

export default function Page() {
  return <SectionPage sectionKey="contact" />;
}
