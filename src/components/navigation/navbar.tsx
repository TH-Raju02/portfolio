'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { cn } from '@/lib/utils';

export type NavItem = { href: string; label: string };

export function Navbar({
  items,
  brand,
  initials,
  theme,
}: {
  items: NavItem[];
  brand: string;
  initials: string;
  theme: 'dark' | 'light';
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href.split('#')[0]!));

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <nav
        aria-label="Primary"
        className={cn(
          'mx-auto flex h-14 max-w-7xl items-center justify-between rounded-2xl px-3 transition-all duration-500 sm:px-4',
          scrolled ? 'glass-strong shadow-card' : 'border border-transparent',
        )}
      >
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${brand} — home`} onClick={() => setOpen(false)}>
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,var(--cyan),var(--accent),var(--accent-2))] font-display text-sm font-bold text-white shadow-[0_0_24px_-6px_var(--accent)]">
            {initials}
          </span>
          <span className="hidden font-display text-sm font-semibold tracking-tight sm:block">
            {brand}
            <span className="ml-1.5 font-mono text-[10px] text-cyan">OS/2040</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'relative rounded-lg px-3 py-2 text-sm transition-colors',
                  isActive(item.href) ? 'text-fg' : 'text-muted hover:text-fg',
                )}
                aria-current={isActive(item.href) ? 'page' : undefined}
              >
                {isActive(item.href) && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-lg bg-surface-strong ring-1 ring-line-strong"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <ThemeToggle initial={theme} />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:bg-surface hover:text-fg lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="glass-strong mx-auto mt-2 max-w-7xl rounded-2xl p-3 shadow-card lg:hidden"
          >
            <ul className="grid gap-1">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'block rounded-xl px-4 py-3 text-base',
                      isActive(item.href) ? 'bg-surface-strong text-fg' : 'text-muted hover:bg-surface hover:text-fg',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
