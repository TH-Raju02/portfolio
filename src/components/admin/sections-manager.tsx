'use client';

import { ArrowDown, ArrowUp, Loader2, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { inputClass } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/primitives';
import { SECTION_DEFAULTS } from '@/config/sections';
import { cn } from '@/lib/utils';
import { updateSections } from '@/modules/settings/settings.actions';
import type { SectionConfig } from '@/modules/settings/settings.schema';
import { toastResult } from './toast';

/** Enable/disable, rename and reorder the registered sections. Unknown keys can't be added from here. */
export function SectionsManager({ sections }: { sections: SectionConfig[] }) {
  const router = useRouter();
  const [list, setList] = useState(sections);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(list) !== JSON.stringify(sections);

  const update = (i: number, patch: Partial<SectionConfig>) => setList((l) => l.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, d: -1 | 1) =>
    setList((l) => {
      const next = l.slice();
      const [item] = next.splice(i, 1);
      next.splice(i + d, 0, item!);
      return next;
    });

  const save = () =>
    start(async () => {
      const res = await updateSections(list.map((s, order) => ({ ...s, order })));
      toastResult(res);
      if (res.ok) router.refresh();
    });

  return (
    <GlassCard border={false} className="p-6">
      <ol className="space-y-2">
        {list.map((s, i) => {
          const meta = SECTION_DEFAULTS[s.key];
          const id = `section-${s.key}`;
          return (
            <li key={s.key} className={cn('flex flex-wrap items-center gap-3 rounded-xl border border-line bg-bg/30 p-3', !s.enabled && 'opacity-60')}>
              <span className="w-6 text-center font-mono text-xs text-subtle">{i + 1}</span>
              <label className="relative inline-flex cursor-pointer items-center" htmlFor={id}>
                <input id={id} type="checkbox" className="peer sr-only" checked={s.enabled} disabled={s.key === 'hero'} onChange={(e) => update(i, { enabled: e.target.checked })} />
                <span aria-hidden className="relative h-6 w-11 rounded-full bg-line-strong transition peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-cyan peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
                <span className="sr-only">Show {meta.title}</span>
              </label>
              <div className="min-w-40 flex-1">
                <input
                  aria-label={`Title for ${meta.title}`}
                  value={s.title}
                  placeholder={meta.title}
                  maxLength={60}
                  onChange={(e) => update(i, { title: e.target.value })}
                  className={cn(inputClass, 'py-1.5')}
                />
              </div>
              <code className="hidden text-xs text-subtle sm:inline">{meta.path}</code>
              <div className="flex">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1.5 text-muted hover:text-fg disabled:opacity-30" aria-label={`Move ${meta.title} up`}>
                  <ArrowUp size={16} />
                </button>
                <button type="button" disabled={i === list.length - 1} onClick={() => move(i, 1)} className="rounded p-1.5 text-muted hover:text-fg disabled:opacity-30" aria-label={`Move ${meta.title} down`}>
                  <ArrowDown size={16} />
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 flex items-center justify-end gap-3 border-t border-line pt-5">
        {dirty && <span className="mr-auto text-xs text-warning">Unsaved changes</span>}
        <Button onClick={save} disabled={pending || !dirty}>
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save sections
        </Button>
      </div>
    </GlassCard>
  );
}
