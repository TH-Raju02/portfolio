'use client';

import { RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type Difficulty = 'easy' | 'medium' | 'hard';

export function DifficultyPicker({
  value,
  onChange,
  options = ['easy', 'medium', 'hard'],
  label = 'Difficulty',
}: {
  value: string;
  onChange: (v: Difficulty) => void;
  options?: Difficulty[];
  label?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl border border-line bg-bg/40 p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition',
            value === o ? 'bg-[linear-gradient(110deg,var(--accent),var(--accent-2))] text-white' : 'text-muted hover:text-fg',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function Stat({ label, value, accent }: { label: string; value: ReactNode; accent?: boolean }) {
  return (
    <div className="glass min-w-24 rounded-xl px-4 py-2.5">
      <p className="font-mono text-[10px] tracking-widest text-subtle uppercase">{label}</p>
      <p className={cn('font-display text-xl font-semibold tabular-nums', accent && 'text-gradient')}>{value}</p>
    </div>
  );
}

export function GameShell({
  title,
  instructions,
  controls,
  stats,
  onRestart,
  children,
}: {
  title: string;
  instructions: string;
  controls?: ReactNode;
  stats?: ReactNode;
  onRestart: () => void;
  children: ReactNode;
}) {
  return (
    <div className="glass gradient-border rounded-3xl p-5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">{instructions}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {controls}
          <Button variant="secondary" size="sm" onClick={onRestart}>
            <RotateCcw size={15} /> Restart
          </Button>
        </div>
      </div>
      {stats && <div className="mb-6 flex flex-wrap gap-3">{stats}</div>}
      {children}
    </div>
  );
}
