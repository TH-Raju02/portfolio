import Link from 'next/link';
import { PageHeader } from '@/components/admin/admin-shell';
import { MessagesList } from '@/components/admin/messages-list';
import { Pagination, pageParam } from '@/components/admin/pagination';
import { requireAdminPage } from '@/lib/auth/session';
import { cn } from '@/lib/utils';
import { contactRepository } from '@/modules/contact/contact.repository';

export const metadata = { title: 'Messages' };

const FILTERS = ['all', 'unread', 'read'] as const;

export default async function Page({ searchParams }: PageProps<'/admin/messages'>) {
  await requireAdminPage();
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f === sp.filter) ?? 'all';
  const page = pageParam(sp.page);
  const data = await contactRepository.list({ page, limit: 20, filter });
  return (
    <>
      <PageHeader title="Messages" description="Messages from the contact form. Opening a message marks it as read." />
      <div className="mb-4 flex gap-2" role="tablist" aria-label="Filter messages">
        {FILTERS.map((f) => (
          <Link
            key={f}
            href={f === 'all' ? '/admin/messages' : `/admin/messages?filter=${f}`}
            role="tab"
            aria-selected={filter === f}
            className={cn('rounded-full px-3 py-1 text-xs capitalize ring-1', filter === f ? 'bg-accent/15 text-accent ring-accent/40' : 'text-muted ring-line hover:text-fg')}
          >
            {f}
          </Link>
        ))}
        <span className="ml-auto self-center text-xs text-subtle">{data.total} total</span>
      </div>
      <MessagesList items={data.items} />
      <Pagination page={data.page} pages={data.pages} basePath="/admin/messages" params={filter === 'all' ? {} : { filter }} />
    </>
  );
}
