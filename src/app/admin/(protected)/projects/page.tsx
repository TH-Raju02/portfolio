import { PageHeader } from '@/components/admin/admin-shell';
import { ResourceManager } from '@/components/admin/resource-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { projectRepository } from '@/modules/projects/project.repository';

export const metadata = { title: 'Projects' };

export default async function Page() {
  await requireAdminPage();
  const items = await projectRepository.list({ includeDrafts: true });
  return (
    <>
      <PageHeader title="Projects" description="Case studies with screenshots, links and outcomes. Featured projects are shown first." />
      <ResourceManager resource="projects" items={items} />
    </>
  );
}
