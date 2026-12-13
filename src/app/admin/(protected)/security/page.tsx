import Link from 'next/link';
import { PageHeader } from '@/components/admin/admin-shell';
import { ChangePasswordForm, SessionsList, type SessionView } from '@/components/admin/security-panel';
import { GlassCard } from '@/components/ui/primitives';
import { authService, requireAdminPage } from '@/lib/auth/session';
import { cn, formatDateTime } from '@/lib/utils';
import { listActivity } from '@/modules/activity/activity.service';

export const metadata = { title: 'Security' };

/** Coarse, human-readable device label — the full user-agent is never shown or needed. */
function describeDevice(ua: string): string {
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown OS';
  return ua ? `${browser} on ${os}` : 'Unknown device';
}

export default async function Page() {
  const session = await requireAdminPage();
  const [sessions, logins] = await Promise.all([authService.listSessions(session.adminId), listActivity({ kind: 'auth', limit: 15 })]);
  const views: SessionView[] = sessions.map((s) => ({
    id: s.id,
    current: s.id === session.sessionId,
    device: describeDevice(s.userAgent),
    createdAt: s.createdAt.toISOString(),
    lastSeenAt: s.lastSeenAt.toISOString(),
    expiresAt: s.expiresAt.toISOString(),
  }));
  return (
    <>
      <PageHeader title="Security" description={`Signed in as ${session.email}. Sessions expire after 2 hours of inactivity and 12 hours at most.`} />
      <div className="space-y-6">
        <ChangePasswordForm />
        <SessionsList sessions={views} />
        <GlassCard border={false} className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold">Recent sign-in activity</h2>
            <Link href="/admin/activity?kind=auth" className="text-xs text-accent hover:underline">
              Full log
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line text-sm">
            {logins.items.length === 0 && <li className="py-3 text-muted">No sign-in activity yet.</li>}
            {logins.items.map((a) => (
              <li key={a._id} className="flex items-center gap-3 py-2.5">
                <span className={cn('h-2 w-2 shrink-0 rounded-full', a.success === false ? 'bg-danger' : 'bg-success')} aria-hidden />
                <span className="flex-1 font-mono text-xs">{a.action}</span>
                <span className="hidden text-xs text-muted sm:inline">{a.userAgent ? describeDevice(a.userAgent) : ''}</span>
                <time className="text-xs text-subtle">{formatDateTime(a.createdAt)}</time>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-subtle">
            Locked out? Five failed attempts lock sign-in for 15 minutes. If you lose access completely, run <code>npm run admin:init -- --reset</code> on the server.
          </p>
        </GlassCard>
      </div>
    </>
  );
}
