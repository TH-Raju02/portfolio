import { PageHeader } from '@/components/admin/admin-shell';
import { ResourceManager } from '@/components/admin/resource-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { certificationRepository } from '@/modules/certifications/certification.repository';

export const metadata = { title: 'Certifications' };

export default async function Page() {
  await requireAdminPage();
  const items = await certificationRepository.list({ includeDrafts: true });
  return (
    <>
      <PageHeader title="Certifications" description="Certificates with images and verification links." />
      <ResourceManager resource="certifications" items={items} />
    </>
  );
}
