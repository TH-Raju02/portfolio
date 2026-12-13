import { PageHeader } from '@/components/admin/admin-shell';
import { ResourceManager } from '@/components/admin/resource-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { educationRepository } from '@/modules/education/education.repository';

export const metadata = { title: 'Education' };

export default async function Page() {
  await requireAdminPage();
  const items = await educationRepository.list({ includeDrafts: true });
  return (
    <>
      <PageHeader title="Education" description="Degrees, diplomas and schooling." />
      <ResourceManager resource="education" items={items} />
    </>
  );
}
