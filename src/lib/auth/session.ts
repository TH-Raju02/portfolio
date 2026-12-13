import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createAuthService, type AuthenticatedSession } from '@/modules/auth/auth.service';
import { mongoAuthRepository } from '@/modules/auth/auth.repository';
import { burnPasswordCheck, hashPassword, verifyPassword } from './password';
import { sessionCookieName } from './config';
import { assertSameOrigin, getClientIp, getUserAgent, hashIp } from '@/lib/security/request';

export const authService = createAuthService({
  repo: mongoAuthRepository,
  hashPassword,
  verifyPassword,
  burnPasswordCheck,
});

export async function requestContext() {
  return { ipHash: hashIp(await getClientIp()), userAgent: await getUserAgent() };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const jar = await cookies();
  jar.set(sessionCookieName(), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    expires: new Date(expiresAt.getTime() + 60 * 60 * 1000), // server-side expiry is authoritative
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete({ name: sessionCookieName(), path: '/' });
}

export async function readSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(sessionCookieName())?.value;
}

/** Current admin session (memoised per request). Always validated against the database. */
export const getCurrentSession = cache(async (): Promise<AuthenticatedSession | null> => {
  try {
    return await authService.validateSession(await readSessionToken());
  } catch {
    return null;
  }
});

/** For admin pages/layouts: redirects to login when unauthenticated. */
export async function requireAdminPage(): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) redirect('/admin/login');
  return session;
}

export class UnauthorizedError extends Error {
  constructor() {
    super('Unauthorized');
    this.name = 'UnauthorizedError';
  }
}

/**
 * For Server Actions and Route Handlers that change state:
 * verifies the session independently AND requires a same-origin Origin header (CSRF defence in depth).
 */
export async function requireAdmin(): Promise<AuthenticatedSession> {
  try {
    await assertSameOrigin();
  } catch {
    throw new UnauthorizedError();
  }
  const session = await getCurrentSession();
  if (!session) throw new UnauthorizedError();
  return session;
}

/** For read-only admin route handlers (GET) where browsers may omit Origin. */
export async function requireAdminRead(): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) throw new UnauthorizedError();
  return session;
}
