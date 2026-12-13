import mongoose from 'mongoose';
import { connectDB } from '@/lib/database/connection';
import { AnalyticsModel } from './analytics.model';

const PATH_RE = /^\/[a-z0-9/_-]{0,150}$/i;

export function normalizeTrackedPath(path: string): string | null {
  const clean = path.split(/[?#]/)[0] ?? '';
  if (!PATH_RE.test(clean) || clean.startsWith('/admin') || clean.startsWith('/api')) return null;
  return clean.length > 1 ? clean.replace(/\/+$/, '') : clean;
}

export function utcDay(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export async function recordPageView(path: string): Promise<boolean> {
  const normalized = normalizeTrackedPath(path);
  if (!normalized) return false;
  await connectDB();
  await AnalyticsModel.updateOne({ day: utcDay(), path: normalized }, { $inc: { views: 1 } }, { upsert: true });
  return true;
}

export async function analyticsSummary(days = 30) {
  await connectDB();
  const since = utcDay(new Date(Date.now() - (days - 1) * 86_400_000));
  const match = mongoose.trusted({ day: { $gte: since } });
  const [byDay, byPath] = await Promise.all([
    AnalyticsModel.aggregate<{ _id: string; views: number }>([
      { $match: match },
      { $group: { _id: '$day', views: { $sum: '$views' } } },
      { $sort: { _id: 1 } },
    ]),
    AnalyticsModel.aggregate<{ _id: string; views: number }>([
      { $match: match },
      { $group: { _id: '$path', views: { $sum: '$views' } } },
      { $sort: { views: -1 } },
      { $limit: 8 },
    ]),
  ]);
  const map = new Map(byDay.map((d) => [d._id, d.views]));
  const series = Array.from({ length: days }, (_, i) => {
    const day = utcDay(new Date(Date.now() - (days - 1 - i) * 86_400_000));
    return { day, views: map.get(day) ?? 0 };
  });
  const total = series.reduce((s, d) => s + d.views, 0);
  return { total, series, topPaths: byPath.map((p) => ({ path: p._id, views: p.views })) };
}
