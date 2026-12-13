import { PageHeader } from '@/components/admin/admin-shell';
import { ResumeManager } from '@/components/admin/resume-manager';
import { requireAdminPage } from '@/lib/auth/session';
import { resumeRepository } from '@/modules/resume/resume.repository';

export const metadata = { title: 'Resume' };

export default async function Page() {
  await requireAdminPage();
  const items = await resumeRepository.list();
  return (
    <>
      <PageHeader title="Resume" description="Upload new versions, choose which one is active and whether visitors can download it." />
      <ResumeManager items={items} />
    </>
  );
}
