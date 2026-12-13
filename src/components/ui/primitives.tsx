import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-7xl px-5 sm:px-8', className)} {...props} />;
}

export function GlassCard({
  className,
  glow,
  border = true,
  ...props
}: HTMLAttributes<HTMLDivElement> & { glow?: boolean; border?: boolean }) {
  return (
    <div
      className={cn(
        'glass rounded-2xl shadow-card',
        border && 'gradient-border',
        glow && 'shadow-glow',
        className,
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  tone = 'default',
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'muted' }) {
  const tones = {
    default: 'border-line-strong bg-surface text-fg',
    accent: 'border-accent/30 bg-accent/10 text-accent',
    success: 'border-success/30 bg-success/10 text-success',
    warning: 'border-warning/30 bg-warning/10 text-warning',
    danger: 'border-danger/30 bg-danger/10 text-danger',
    muted: 'border-line bg-transparent text-muted',
  } as const;
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium', tones[tone], className)}
      {...props}
    />
  );
}

export function GradientText({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('text-gradient animate-gradient-pan', className)} {...props} />;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  as: Tag = 'h2',
}: {
  index?: number;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
}) {
  return (
    <header className={cn('mb-12 max-w-3xl', align === 'center' && 'mx-auto text-center')}>
      <p className="mb-3 font-mono text-xs tracking-[0.25em] text-cyan uppercase">
        {index !== undefined && <span className="text-subtle">{`${String(index).padStart(2, '0')} // `}</span>}
        {eyebrow}
      </p>
      <Tag className="text-3xl leading-tight font-semibold text-balance sm:text-4xl lg:text-5xl">{title}</Tag>
      {description && <p className="mt-4 text-base leading-relaxed text-pretty text-muted sm:text-lg">{description}</p>}
    </header>
  );
}

export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: ReactNode }) {
  return (
    <div className="glass flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
      {icon && <div className="mb-4 text-subtle">{icon}</div>}
      <p className="font-display text-lg font-medium">{title}</p>
      {description && <p className="mt-2 max-w-md text-sm text-muted">{description}</p>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-surface-strong/70', className)} aria-hidden />;
}

export function StatusDot({ status }: { status: 'available' | 'open' | 'busy' | 'unavailable' }) {
  const color = {
    available: 'bg-success',
    open: 'bg-cyan',
    busy: 'bg-warning',
    unavailable: 'bg-danger',
  }[status];
  return (
    <span className="relative inline-flex h-2.5 w-2.5" aria-hidden>
      <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', color)} />
      <span className={cn('relative inline-flex h-2.5 w-2.5 rounded-full', color)} />
    </span>
  );
}
