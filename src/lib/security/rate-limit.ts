import mongoose, { Schema } from 'mongoose';
import { connectDB } from '@/lib/database/connection';

/**
 * Fixed-window rate limiter backed by MongoDB (TTL index cleans up expired windows).
 * Works across serverless instances without Redis. Swap for Upstash Redis if traffic grows.
 */
type RateLimitDoc = { bucket: string; identifier: string; windowStart: number; count: number; expiresAt: Date };

const RateLimitSchema = new Schema<RateLimitDoc>(
  {
    bucket: { type: String, required: true },
    identifier: { type: String, required: true },
    windowStart: { type: Number, required: true },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);
RateLimitSchema.index({ bucket: 1, identifier: 1, windowStart: 1 }, { unique: true });
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RateLimit =
  (mongoose.models.RateLimit as mongoose.Model<RateLimitDoc> | undefined) ??
  mongoose.model<RateLimitDoc>('RateLimit', RateLimitSchema);

export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterSeconds: number };

export async function rateLimit(
  bucket: string,
  identifier: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  await connectDB();
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const expiresAt = new Date(windowStart + windowMs);

  const doc = await RateLimit.findOneAndUpdate(
    { bucket, identifier, windowStart },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, returnDocument: 'after', lean: true },
  );
  const count = doc?.count ?? 1;
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    retryAfterSeconds: Math.max(1, Math.ceil((expiresAt.getTime() - now) / 1000)),
  };
}

/** Clears all windows of a limiter bucket for an identifier (e.g. after a successful login). */
export async function resetRateLimit(bucket: string, identifier: string): Promise<void> {
  await connectDB();
  await RateLimit.deleteMany({ bucket, identifier });
}
