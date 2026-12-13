import 'server-only';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { env } from '@/lib/env';

/**
 * Best-effort client IP. X-Forwarded-For is only trusted when TRUST_PROXY=true
 * (e.g. on Vercel); otherwise it could be spoofed to bypass rate limits.
 */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  if (env().TRUST_PROXY) {
    const fwd = h.get('x-forwarded-for');
    if (fwd) return fwd.split(',')[0]!.trim();
    const real = h.get('x-real-ip');
    if (real) return real.trim();
  }
  return h.get('x-real-ip')?.trim() || '0.0.0.0';
}

export async function getUserAgent(): Promise<string> {
  const h = await headers();
  return (h.get('user-agent') ?? 'unknown').slice(0, 300);
}

/** One-way salted hash so raw IPs are never stored. */
export function hashIp(ip: string): string {
  const salt = env().IP_HASH_SALT ?? 'dev-only-salt';
  return createHash('sha256').update(`${salt}:${ip}`).digest('base64url').slice(0, 32);
}

/**
 * Verifies the request Origin matches SITE_URL (or the Host header).
 * Next.js already checks Server Action origins, but skips requests without an Origin header —
 * this stricter check requires one for every state-changing admin request.
 */
export async function assertSameOrigin(): Promise<void> {
  const h = await headers();
  const origin = h.get('origin');
  if (!origin) throw new Error('Missing Origin header');
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new Error('Invalid Origin header');
  }
  const allowed = new Set<string>();
  try {
    allowed.add(new URL(env().SITE_URL).host);
  } catch {
    /* ignore */
  }
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (host) allowed.add(host);
  if (!allowed.has(originHost)) throw new Error('Cross-origin request rejected');
}
