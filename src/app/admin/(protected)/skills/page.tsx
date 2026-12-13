import { PageHeader } from '@/components/admin/admin-shell';
import { ResourceManager } from '@/components/admin/resource-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { skillRepository } from '@/modules/skills/skill.repository';

export const metadata = { title: 'Skills' };

export default async function Page() {
  await requireAdminPage();
  const items = await skillRepository.list({ includeDrafts: true });
  return (
    <>
      <PageHeader title="Skills" description="Grouped by category on the public site. Proficiency labels are optional." />
      <ResourceManager resource="skills" items={items} />
    </>
  );
}
