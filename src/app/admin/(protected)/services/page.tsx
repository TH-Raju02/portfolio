import { PageHeader } from '@/components/admin/admin-shell';
import { ResourceManager } from '@/components/admin/resource-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { serviceRepository } from '@/modules/services/service.repository';

export const metadata = { title: 'Services' };

export default async function Page() {
  await requireAdminPage();
  const items = await serviceRepository.list({ includeDrafts: true });
  return (
    <>
      <PageHeader title="Services" description="What you offer to clients and employers." />
      <ResourceManager resource="services" items={items} />
    </>
  );
}
