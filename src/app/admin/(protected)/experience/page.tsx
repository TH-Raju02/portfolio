import { PageHeader } from '@/components/admin/admin-shell';
import { ResourceManager } from '@/components/admin/resource-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { experienceRepository } from '@/modules/experience/experience.repository';

export const metadata = { title: 'Experience' };

export default async function Page() {
  await requireAdminPage();
  const items = await experienceRepository.list({ includeDrafts: true });
  return (
    <>
      <PageHeader title="Experience" description="Companies and roles shown on the career timeline. Order here is the order visitors see." />
      <ResourceManager resource="experience" items={items} />
    </>
  );
}
