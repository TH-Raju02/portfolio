import Link from 'next/link';
import { PageHeader } from '@/components/admin/admin-shell';
import { Pagination, pageParam } from '@/components/admin/pagination';
import { GlassCard } from '@/components/ui/primitives';
import { requireAdminPage } from '@/lib/auth/session';
import { cn, formatDateTime } from '@/lib/utils';
import { ACTIVITY_KINDS } from '@/modules/activity/activity.model';
import { listActivity } from '@/modules/activity/activity.service';

export const metadata = { title: 'Activity log' };

export default async function Page({ searchParams }: PageProps<'/admin/activity'>) {
  await requireAdminPage();
  const sp = await searchParams;
  const kind = ACTIVITY_KINDS.find((k) => k === sp.kind);
  const data = await listActivity({ kind, page: pageParam(sp.page), limit: 30 });
  return (
    <>
      <PageHeader title="Activity log" description="Sign-ins, security events and content changes from the last 180 days. IP addresses are stored only as salted hashes." />
      <div className="mb-4 flex flex-wrap gap-2" aria-label="Filter by type">
        {[undefined, ...ACTIVITY_KINDS].map((k) => (
          <Link
            key={k ?? 'all'}
            href={k ? `/admin/activity?kind=${k}` : '/admin/activity'}
            aria-current={kind === k ? 'page' : undefined}
            className={cn('rounded-full px-3 py-1 text-xs capitalize ring-1', kind === k ? 'bg-accent/15 text-accent ring-accent/40' : 'text-muted ring-line hover:text-fg')}
          >
            {k ?? 'all'}
          </Link>
        ))}
      </div>
      <GlassCard border={false} className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-subtle">
            <tr>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Details</th>
              <th className="px-4 py-3 font-medium">Result</th>
            </tr>
          </thead>
          <tbody>
            {data.items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted">
                  No activity recorded.
                </td>
              </tr>
            )}
            {data.items.map((a) => (
              <tr key={a._id} className="border-t border-line align-top">
                <td className="px-4 py-2.5 whitespace-nowrap text-xs text-muted">{formatDateTime(a.createdAt)}</td>
                <td className="px-4 py-2.5 text-xs capitalize">{a.kind}</td>
                <td className="px-4 py-2.5 font-mono text-xs">{a.action}</td>
                <td className="max-w-80 px-4 py-2.5 text-xs text-muted">
                  <span className="line-clamp-2">{[a.entity, a.summary].filter(Boolean).join(' · ') || '—'}</span>
                </td>
                <td className={cn('px-4 py-2.5 text-xs', a.success === false ? 'text-danger' : 'text-success')}>{a.success === false ? 'Failed' : 'OK'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
      <Pagination page={data.page} pages={data.pages} basePath="/admin/activity" params={kind ? { kind } : {}} />
    </>
  );
}
