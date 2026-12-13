import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/database/connection';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Liveness/readiness probe. Reveals no versions or configuration. */
export async function GET() {
  try {
    const conn = await connectDB();
    await conn.connection.db?.admin().ping();
    return NextResponse.json({ status: 'ok', database: 'up' });
  } catch {
    return NextResponse.json({ status: 'degraded', database: 'down' }, { status: 503 });
  }
}
