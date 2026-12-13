import { PageHeader } from '@/components/admin/admin-shell';
import { SettingsForm } from '@/components/admin/singleton-forms';
import { requireAdminPage } from '@/lib/auth/session';
import { FALLBACK_SETTINGS } from '@/modules/content/content.service';
import { settingsRepository } from '@/modules/settings/settings.repository';

export const metadata = { title: 'Settings' };

export default async function Page() {
  await requireAdminPage();
  const settings = { ...FALLBACK_SETTINGS, ...((await settingsRepository.get()) ?? {}) };
  return (
    <>
      <PageHeader title="Settings" description="Site title, SEO, theme colours and effects." />
      <SettingsForm settings={settings} />
    </>
  );
}
