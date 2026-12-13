import { PageHeader } from '@/components/admin/admin-shell';
import { ProfileForm } from '@/components/admin/singleton-forms';
import { requireAdminPage } from '@/lib/auth/session';
import { FALLBACK_PROFILE } from '@/modules/content/content.service';
import { profileRepository } from '@/modules/profile/profile.repository';

export const metadata = { title: 'Profile' };

export default async function Page() {
  await requireAdminPage();
  const profile = { ...FALLBACK_PROFILE, ...((await profileRepository.get()) ?? {}) };
  return (
    <>
      <PageHeader title="Profile" description="Your name, title, biography, contact details, WhatsApp and photo." />
      <ProfileForm profile={profile} />
    </>
  );
}
