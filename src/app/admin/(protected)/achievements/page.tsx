import { PageHeader } from '@/components/admin/admin-shell';
import { ResourceManager } from '@/components/admin/resource-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { achievementRepository } from '@/modules/achievements/achievement.repository';

export const metadata = { title: 'Achievements' };

export default async function Page() {
  await requireAdminPage();
  const items = await achievementRepository.list({ includeDrafts: true });
  return (
    <>
      <PageHeader title="Achievements" description="Awards, contests and other recognitions." />
      <ResourceManager resource="achievements" items={items} />
    </>
  );
}
