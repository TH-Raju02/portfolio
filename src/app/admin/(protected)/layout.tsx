import { draftMode } from 'next/headers';
import { requireAdminPage } from '@/lib/auth/session';
import { AdminShell } from '@/components/admin/admin-shell';
import { contactRepository } from '@/modules/contact/contact.repository';

/** Server-enforced gate for every admin page: the session is validated against the database here. */
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdminPage();
  const [counts, draft] = await Promise.all([contactRepository.counts().catch(() => ({ unread: 0 })), draftMode()]);
  return (
    <AdminShell email={session.email} unread={counts.unread} preview={draft.isEnabled}>
      {children}
    </AdminShell>
  );
}
