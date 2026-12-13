import { PageHeader } from '@/components/admin/admin-shell';
import { SectionsManager } from '@/components/admin/sections-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { normalizeSections } from '@/modules/content/content.service';
import { settingsRepository } from '@/modules/settings/settings.repository';

export const metadata = { title: 'Sections' };

export default async function Page() {
  await requireAdminPage();
  const settings = await settingsRepository.get();
  return (
    <>
      <PageHeader
        title="Sections"
        description="Turn sections on or off, rename them and change their order. This controls both the navigation and the home page. A disabled section's page returns 404."
      />
      <SectionsManager sections={normalizeSections(settings?.sections)} />
    </>
  );
}
