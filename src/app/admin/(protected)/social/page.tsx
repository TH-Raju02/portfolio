import { PageHeader } from '@/components/admin/admin-shell';
import { ResourceManager } from '@/components/admin/resource-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { socialRepository } from '@/modules/social/social.repository';

export const metadata = { title: 'Social links' };

export default async function Page() {
  await requireAdminPage();
  const items = await socialRepository.list({ includeDrafts: true });
  return (
    <>
      <PageHeader title="Social links" description="Profiles shown in the hero, contact section and footer." />
      <ResourceManager resource="social" items={items} />
    </>
  );
}
