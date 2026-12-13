import { connectDB } from '@/lib/database/connection';
import { logError } from '@/lib/security/redact';
import { serialize } from '@/lib/utils';
import { ActivityLogModel, type ACTIVITY_KINDS } from './activity.model';

export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

export type ActivityEntry = {
  kind: ActivityKind;
  action: string;
  entity?: string;
  entityId?: string;
  summary?: string;
  success?: boolean;
  ipHash?: string;
  userAgent?: string;
};

export type ActivityItem = ActivityEntry & { _id: string; createdAt: string };

/** Records an activity entry. Never throws — logging must not break the user flow. */
export async function recordActivity(entry: ActivityEntry): Promise<void> {
  try {
    await connectDB();
    await ActivityLogModel.create({ ...entry, summary: entry.summary?.slice(0, 300) ?? '' });
  } catch (err) {
    logError('activity', err);
  }
}

export async function listActivity(opts: { kind?: ActivityKind; page?: number; limit?: number } = {}) {
  await connectDB();
  const limit = Math.min(Math.max(opts.limit ?? 25, 1), 100);
  const page = Math.max(opts.page ?? 1, 1);
  const filter = opts.kind ? { kind: opts.kind } : {};
  const [items, total] = await Promise.all([
    ActivityLogModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ActivityLogModel.countDocuments(filter),
  ]);
  return { items: serialize<ActivityItem[]>(items), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}
