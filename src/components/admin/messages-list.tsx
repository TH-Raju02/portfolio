'use client';

import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Badge, EmptyState, GlassCard } from '@/components/ui/primitives';
import { cn, formatDateTime } from '@/lib/utils';
import { deleteMessage, setMessageRead } from '@/modules/contact/contact.actions';
import type { ContactMessageItem } from '@/modules/contact/contact.schema';
import { toastResult } from './toast';

/** Message text is rendered as plain text (React escapes it) — never as HTML. */
export function MessagesList({ items }: { items: ContactMessageItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const toggle = (m: ContactMessageItem) => {
    const next = open === m._id ? null : m._id;
    setOpen(next);
    if (next && !m.read) start(async () => {
      const res = await setMessageRead(m._id, true);
      if (res.ok) router.refresh();
    });
  };

  const run = (fn: () => ReturnType<typeof deleteMessage>) =>
    start(async () => {
      const res = await fn();
      toastResult(res);
      if (res.ok) router.refresh();
    });

  if (items.length === 0) return <EmptyState title="No messages here" description="Messages sent through the contact form appear here." icon={<Mail size={22} />} />;

  return (
    <ul className="space-y-2">
      {items.map((m) => {
        const isOpen = open === m._id;
        const replySubject = encodeURIComponent(`Re: ${m.subject || 'Your message'}`);
        return (
          <li key={m._id}>
            <GlassCard border={false} className={cn('overflow-hidden', !m.read && 'border-accent/30')}>
              <button type="button" onClick={() => toggle(m)} aria-expanded={isOpen} className="flex w-full items-start gap-3 p-4 text-left">
                {m.read ? <MailOpen size={18} className="mt-0.5 shrink-0 text-subtle" aria-hidden /> : <Mail size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />}
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={cn('truncate', !m.read && 'font-semibold')}>{m.name}</span>
                    <span className="truncate text-xs text-muted">&lt;{m.email}&gt;</span>
                    {!m.read && <Badge tone="accent">New</Badge>}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-muted">{m.subject || m.message.slice(0, 120)}</span>
                </span>
                <time className="shrink-0 text-xs text-subtle">{formatDateTime(m.createdAt)}</time>
              </button>
              {isOpen && (
                <div className="border-t border-line p-4">
                  {m.subject && <p className="mb-2 text-sm font-medium">{m.subject}</p>}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-fg/90">{m.message}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href={`mailto:${encodeURIComponent(m.email)}?subject=${replySubject}`} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:opacity-90">
                      <Reply size={14} /> Reply by email
                    </a>
                    <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => setMessageRead(m._id, false))}>
                      <Mail size={14} /> Mark unread
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={pending}
                      onClick={() => {
                        if (confirm('Delete this message?')) run(() => deleteMessage(m._id));
                      }}
                    >
                      <Trash2 size={14} /> Delete
                    </Button>
                  </div>
                </div>
              )}
            </GlassCard>
          </li>
        );
      })}
    </ul>
  );
}
