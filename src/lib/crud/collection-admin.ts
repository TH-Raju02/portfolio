import 'server-only';
import { updateTag } from 'next/cache';
import { z } from 'zod';
import { fail, ok, zodFieldErrors, type ActionResult } from '@/lib/utils/action-result';
import { objectId } from '@/lib/validation/common';
import { adminAction, audit as writeAudit } from './admin-action';
import type { BaseItem, CollectionRepository } from './collection-repository';

type Config<S extends z.ZodType, TItem extends BaseItem> = {
  entity: string; // e.g. "experience"
  schema: S;
  repo: CollectionRepository<z.output<S>, TItem>;
  tag: string;
  label: (item: z.output<S>) => string;
  /** Optional extra business rule (e.g. unique slug). Return an error message to reject. */
  beforeSave?: (data: z.output<S>, id: string | null) => Promise<string | null>;
};

const SaveEnvelope = z.object({ id: objectId.nullable().optional(), data: z.unknown() });

/**
 * Builds the admin service for an orderable content collection.
 * Every operation independently: authenticates + checks origin, validates input,
 * persists through the repository, expires the public cache tag and writes an audit entry.
 */
export function createCollectionAdmin<S extends z.ZodType, TItem extends BaseItem>(cfg: Config<S, TItem>) {
  const guarded = <T>(action: string, fn: () => Promise<ActionResult<T>>) => adminAction(`${cfg.entity}.${action}`, fn);

  const audit = (action: string, entityId: string, summary: string) =>
    writeAudit({ kind: 'content', action: `${cfg.entity}.${action}`, entity: cfg.entity, entityId, summary });

  return {
    async list(): Promise<TItem[]> {
      return cfg.repo.list({ includeDrafts: true });
    },

    save(input: unknown): Promise<ActionResult<TItem>> {
      return guarded('save', async () => {
        const envelope = SaveEnvelope.safeParse(input);
        if (!envelope.success) return fail('Invalid request');
        const parsed = cfg.schema.safeParse(envelope.data.data);
        if (!parsed.success) return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
        const id = envelope.data.id ?? null;
        const rule = await cfg.beforeSave?.(parsed.data, id);
        if (rule) return fail(rule);
        const item = id ? await cfg.repo.update(id, parsed.data) : await cfg.repo.create(parsed.data);
        if (!item) return fail('Item not found');
        updateTag(cfg.tag);
        await audit(id ? 'update' : 'create', item._id, cfg.label(parsed.data));
        return ok(item, 'Saved');
      });
    },

    remove(id: unknown): Promise<ActionResult<null>> {
      return guarded('delete', async () => {
        const parsed = objectId.safeParse(id);
        if (!parsed.success) return fail('Invalid id');
        const done = await cfg.repo.softDelete(parsed.data);
        if (!done) return fail('Item not found');
        updateTag(cfg.tag);
        await audit('delete', parsed.data, '');
        return ok(null, 'Deleted');
      });
    },

    reorder(ids: unknown): Promise<ActionResult<null>> {
      return guarded('reorder', async () => {
        const parsed = z.array(objectId).max(500).safeParse(ids);
        if (!parsed.success) return fail('Invalid order');
        await cfg.repo.reorder(parsed.data);
        updateTag(cfg.tag);
        await audit('reorder', '', `${parsed.data.length} items`);
        return ok(null, 'Order updated');
      });
    },

    setStatus(id: unknown, status: unknown): Promise<ActionResult<null>> {
      return guarded('status', async () => {
        const p = z.object({ id: objectId, status: z.enum(['draft', 'published']) }).safeParse({ id, status });
        if (!p.success) return fail('Invalid request');
        const done = await cfg.repo.setStatus(p.data.id, p.data.status);
        if (!done) return fail('Item not found');
        updateTag(cfg.tag);
        await audit(p.data.status === 'published' ? 'publish' : 'unpublish', p.data.id, '');
        return ok(null, p.data.status === 'published' ? 'Published' : 'Moved to drafts');
      });
    },
  };
}
