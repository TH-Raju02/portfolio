import { NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimit } from '@/lib/security/rate-limit';
import { getClientIp, hashIp } from '@/lib/security/request';
import { recordPageView } from '@/modules/analytics/analytics.service';

export const runtime = 'nodejs';

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor/i;
const Body = z.object({ path: z.string().max(200) });

/** Cookie-less page-view beacon. Same-origin only, rate limited, bots ignored. */
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host || URL.parse(origin)?.host !== host) return new NextResponse(null, { status: 204 });
  if (BOT.test(request.headers.get('user-agent') ?? '')) return new NextResponse(null, { status: 204 });
  if (Number(request.headers.get('content-length') ?? 0) > 1024) return new NextResponse(null, { status: 413 });

  try {
    const parsed = Body.safeParse(JSON.parse(await request.text()));
    if (!parsed.success) return new NextResponse(null, { status: 204 });
    const limit = await rateLimit('analytics', hashIp(await getClientIp()), 120, 60 * 60);
    if (limit.allowed) await recordPageView(parsed.data.path);
  } catch {
    /* never fail the page because of analytics */
  }
  return new NextResponse(null, { status: 204 });
}
