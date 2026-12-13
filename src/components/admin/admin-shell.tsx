'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  GraduationCap,
  Handshake,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Mail,
  Menu,
  Settings,
  Share2,
  Shield,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { logoutAction, enablePreviewAction } from '@/modules/auth/auth.actions';
import { cn } from '@/lib/utils';
import { Toaster, toastResult } from './toast';

const NAV = [
  { group: 'Overview', items: [{ href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    group: 'Content',
    items: [
      { href: '/admin/profile', label: 'Profile', icon: User },
      { href: '/admin/experience', label: 'Experience', icon: Briefcase },
      { href: '/admin/education', label: 'Education', icon: GraduationCap },
      { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { href: '/admin/skills', label: 'Skills', icon: Code2 },
      { href: '/admin/certifications', label: 'Certifications', icon: Award },
      { href: '/admin/achievements', label: 'Achievements', icon: Trophy },
      { href: '/admin/services', label: 'Services', icon: Handshake },
      { href: '/admin/social', label: 'Social links', icon: Share2 },
      { href: '/admin/resume', label: 'Resume', icon: FileText },
    ],
  },
  {
    group: 'Site',
    items: [
      { href: '/admin/messages', label: 'Messages', icon: Mail },
      { href: '/admin/sections', label: 'Sections', icon: LayoutList },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
  {
    group: 'Security',
    items: [
      { href: '/admin/security', label: 'Security', icon: Shield },
      { href: '/admin/activity', label: 'Activity log', icon: Activity },
    ],
  },
];

export function AdminShell({
  email,
  unread,
  preview,
  children,
}: {
  email: string;
  unread: number;
  preview: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  const nav = (
    <nav aria-label="Admin" className="space-y-6">
      {NAV.map((g) => (
        <div key={g.group}>
          <p className="mb-2 px-3 font-mono text-[10px] tracking-[0.2em] text-subtle uppercase">{g.group}</p>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition',
                      active ? 'bg-surface-strong text-fg ring-1 ring-line-strong' : 'text-muted hover:bg-surface hover:text-fg',
                    )}
                  >
                    <item.icon size={16} aria-hidden />
                    <span className="flex-1">{item.label}</span>
                    {item.href === '/admin/messages' && unread > 0 && (
                      <span className="rounded-full bg-accent px-1.5 text-[10px] font-semibold text-white">{unread}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="glass sticky top-0 hidden h-dvh overflow-y-auto border-y-0 border-l-0 p-4 scrollbar-thin lg:block">
        <Link href="/admin/dashboard" className="mb-8 flex items-center gap-2.5 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,var(--cyan),var(--accent),var(--accent-2))] text-white">
            <BookOpen size={18} />
          </span>
          <span className="font-display font-semibold">
            Control <span className="text-gradient">Center</span>
          </span>
        </Link>
        {nav}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" className="absolute inset-0 bg-bg/70 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="glass-strong absolute inset-y-0 left-0 w-72 overflow-y-auto p-4">
            <button type="button" onClick={() => setOpen(false)} className="mb-6 rounded-lg p-2 text-muted hover:text-fg" aria-label="Close menu">
              <X size={18} />
            </button>
            {nav}
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="glass sticky top-0 z-40 flex h-14 items-center gap-3 border-x-0 border-t-0 px-4 sm:px-6">
          <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-2 text-muted hover:text-fg lg:hidden" aria-label="Open menu">
            <Menu size={18} />
          </button>
          <p className="hidden truncate text-xs text-muted sm:block">
            Signed in as <span className="text-fg">{email}</span>
          </p>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  toastResult(await enablePreviewAction(!preview));
                  window.location.reload();
                })
              }
              className={cn('inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs ring-1', preview ? 'bg-warning/15 text-warning ring-warning/30' : 'text-muted ring-line hover:text-fg')}
              title="Preview mode shows drafts on the public site (only to you)"
            >
              {preview ? <Eye size={14} /> : <EyeOff size={14} />} Preview {preview ? 'on' : 'off'}
            </button>
            <a href="/" target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-muted ring-1 ring-line hover:text-fg">
              <ExternalLink size={14} /> View site
            </a>
            <form action={logoutAction}>
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-danger hover:bg-danger/10">
                <LogOut size={14} /> Sign out
              </button>
            </form>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
      <Toaster />
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
