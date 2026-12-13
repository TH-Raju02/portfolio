'use client';

import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUp, Eye, EyeOff, FlaskConical, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import type { BaseItem } from '@/lib/crud/collection-repository';
import { cn } from '@/lib/utils';
import { EntityForm } from './entity-form';
import { RESOURCES, type ResourceKey } from './resources';
import { toastResult } from './toast';

/**
 * Generic CRUD manager for an orderable content collection: create, edit, delete,
 * publish/draft toggle and reordering. Every operation is a server action that re-checks auth.
 */
export function ResourceManager({ resource, items }: { resource: ResourceKey; items: BaseItem[] }) {
  const cfg = RESOURCES[resource];
  const router = useRouter();
  const [editing, setEditing] = useState<BaseItem | 'new' | null>(null);
  const [order, setOrder] = useState(items);
  const [pending, startTransition] = useTransition();
  const [prevItems, setPrevItems] = useState(items);
  if (items !== prevItems) {
    setPrevItems(items);
    setOrder(items);
  }

  const refresh = () => router.refresh();

  function move(index: number, dir: -1 | 1) {
    const next = order.slice();
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item!);
    setOrder(next);
    startTransition(async () => {
      toastResult(await cfg.actions.reorder(next.map((i) => i._id)), 'Order updated');
      refresh();
    });
  }

  function toggleStatus(item: BaseItem) {
    startTransition(async () => {
      toastResult(await cfg.actions.setStatus(item._id, item.status === 'published' ? 'draft' : 'published'));
      refresh();
    });
  }

  function remove(item: BaseItem) {
    if (!window.confirm(`Delete “${cfg.itemTitle(item as never)}”? This cannot be undone from the dashboard.`)) return;
    startTransition(async () => {
      toastResult(await cfg.actions.remove(item._id), 'Deleted');
      if (editing !== 'new' && editing?._id === item._id) setEditing(null);
      refresh();
    });
  }

  const defaults = editing === 'new' ? cfg.defaults : editing ? stripMeta(editing) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {order.length} {order.length === 1 ? 'item' : 'items'} · drafts are hidden from visitors
        </p>
        <Button onClick={() => setEditing('new')}>
          <Plus size={16} /> Add {cfg.singular}
        </Button>
      </div>

      <AnimatePresence>
        {editing && defaults && (
          <motion.section
            key={editing === 'new' ? 'new' : editing._id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-strong rounded-2xl p-5 sm:p-6"
            aria-label={editing === 'new' ? `New ${cfg.singular}` : `Edit ${cfg.singular}`}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">
                {editing === 'new' ? `New ${cfg.singular}` : `Edit: ${cfg.itemTitle(editing as never)}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-fg" aria-label="Close editor">
                <X size={18} />
              </button>
            </div>
            <EntityForm
              schema={cfg.schema}
              fields={cfg.fields}
              defaultValues={defaults}
              onSave={(data) => cfg.actions.save({ id: editing === 'new' ? null : editing._id, data })}
              onSaved={() => {
                setEditing(null);
                refresh();
              }}
            />
          </motion.section>
        )}
      </AnimatePresence>

      {order.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-muted">Nothing here yet. Add your first {cfg.singular}.</div>
      ) : (
        <ul className={cn('space-y-2', pending && 'opacity-70')}>
          {order.map((item, i) => (
            <li key={item._id} className="glass flex flex-wrap items-center gap-3 rounded-xl px-4 py-3">
              <div className="flex flex-col">
                <button type="button" disabled={i === 0 || pending} onClick={() => move(i, -1)} className="rounded p-0.5 text-muted hover:text-fg disabled:opacity-25" aria-label="Move up">
                  <ArrowUp size={14} />
                </button>
                <button type="button" disabled={i === order.length - 1 || pending} onClick={() => move(i, 1)} className="rounded p-0.5 text-muted hover:text-fg disabled:opacity-25" aria-label="Move down">
                  <ArrowDown size={14} />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  <span className="truncate">{cfg.itemTitle(item as never)}</span>
                  {item.status === 'draft' && <Badge tone="warning">Draft</Badge>}
                  {item.sample && (
                    <Badge tone="danger" title="Sample content — replace with your real information">
                      <FlaskConical size={11} /> Sample
                    </Badge>
                  )}
                </p>
                {cfg.itemSubtitle && <p className="truncate text-xs text-muted">{cfg.itemSubtitle(item as never)}</p>}
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => toggleStatus(item)} disabled={pending} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-fg" aria-label={item.status === 'published' ? 'Unpublish' : 'Publish'} title={item.status === 'published' ? 'Published — click to move to drafts' : 'Draft — click to publish'}>
                  {item.status === 'published' ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                <button type="button" onClick={() => setEditing(item)} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-fg" aria-label="Edit">
                  <Pencil size={16} />
                </button>
                <button type="button" onClick={() => remove(item)} disabled={pending} className="rounded-lg p-2 text-danger hover:bg-danger/10" aria-label="Delete">
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function stripMeta(item: BaseItem): Record<string, unknown> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, order, deletedAt, createdAt, updatedAt, ...rest } = item as BaseItem & Record<string, unknown>;
  return rest;
}
