import {
  LOGIN_LOCKOUT_MS,
  LOGIN_MAX_PER_ACCOUNT,
  RESET_TOKEN_TTL_MS,
  SESSION_ABSOLUTE_TIMEOUT_MS,
  SESSION_IDLE_TIMEOUT_MS,
  SESSION_TOUCH_INTERVAL_MS,
} from '@/lib/auth/config';
import { generateToken, hashToken } from '@/lib/auth/tokens';
import type { AuthRepository, SessionRecord } from './auth.repository';

export type AuthDeps = {
  repo: AuthRepository;
  hashPassword: (pw: string) => Promise<string>;
  verifyPassword: (hash: string, pw: string) => Promise<boolean>;
  burnPasswordCheck: (pw: string) => Promise<void>;
  now?: () => Date;
};

export type RequestContext = { ipHash: string; userAgent: string };

export type LoginOutcome =
  | { ok: true; token: string; adminId: string; expiresAt: Date }
  | { ok: false; reason: 'invalid' | 'locked' };

export type AuthenticatedSession = { sessionId: string; adminId: string; email: string; expiresAt: Date };

/** Authentication business rules. Pure w.r.t. infrastructure: everything external is injected. */
export function createAuthService(deps: AuthDeps) {
  const now = deps.now ?? (() => new Date());
  const { repo } = deps;

  function sessionExpiry(createdAt: Date, at: Date): Date {
    const idle = at.getTime() + SESSION_IDLE_TIMEOUT_MS;
    const absolute = createdAt.getTime() + SESSION_ABSOLUTE_TIMEOUT_MS;
    return new Date(Math.min(idle, absolute));
  }

  async function issueSession(adminId: string, ctx: RequestContext) {
    const token = generateToken();
    const at = now();
    const expiresAt = sessionExpiry(at, at);
    await repo.createSession({
      tokenHash: hashToken(token),
      adminId,
      ipHash: ctx.ipHash,
      userAgent: ctx.userAgent,
      lastSeenAt: at,
      expiresAt,
    });
    return { token, expiresAt };
  }

  return {
    /** Verifies credentials, applies account lockout, and issues a brand-new session (rotation). */
    async login(email: string, password: string, ctx: RequestContext): Promise<LoginOutcome> {
      const admin = await repo.findAdminByEmail(email);
      if (!admin) {
        await deps.burnPasswordCheck(password);
        return { ok: false, reason: 'invalid' };
      }
      const at = now();
      if (admin.lockedUntil && admin.lockedUntil > at) {
        await deps.burnPasswordCheck(password);
        return { ok: false, reason: 'locked' };
      }
      const valid = await deps.verifyPassword(admin.passwordHash, password);
      if (!valid) {
        const willLock = admin.failedLoginCount + 1 >= LOGIN_MAX_PER_ACCOUNT;
        await repo.recordFailedLogin(admin.id, willLock ? new Date(at.getTime() + LOGIN_LOCKOUT_MS) : null);
        return { ok: false, reason: willLock ? 'locked' : 'invalid' };
      }
      await repo.recordSuccessfulLogin(admin.id, at);
      const { token, expiresAt } = await issueSession(admin.id, ctx);
      return { ok: true, token, adminId: admin.id, expiresAt };
    },

    /** Validates a session token: not revoked, not expired, issued after the last password change. */
    async validateSession(token: string | undefined | null): Promise<AuthenticatedSession | null> {
      if (!token || token.length < 20 || token.length > 200) return null;
      const session = await repo.findSessionByTokenHash(hashToken(token));
      if (!session || session.revokedAt) return null;
      const at = now();
      if (session.expiresAt <= at) return null;
      const admin = await repo.findAdminById(session.adminId);
      if (!admin) return null;
      if (admin.passwordChangedAt > session.createdAt) return null;

      let expiresAt = session.expiresAt;
      if (at.getTime() - session.lastSeenAt.getTime() > SESSION_TOUCH_INTERVAL_MS) {
        expiresAt = sessionExpiry(session.createdAt, at);
        await repo.touchSession(session.id, at, expiresAt);
      }
      return { sessionId: session.id, adminId: admin.id, email: admin.email, expiresAt };
    },

    async logout(token: string | undefined | null): Promise<void> {
      if (!token) return;
      const session = await repo.findSessionByTokenHash(hashToken(token));
      if (session) await repo.revokeSession(session.id, session.adminId, now());
    },

    /** Changes the password, invalidates every session, and issues a fresh one for the current device. */
    async changePassword(
      adminId: string,
      currentPassword: string,
      newPassword: string,
      ctx: RequestContext,
    ): Promise<{ ok: true; token: string; expiresAt: Date } | { ok: false; reason: 'invalid' }> {
      const admin = await repo.findAdminById(adminId);
      if (!admin || !(await deps.verifyPassword(admin.passwordHash, currentPassword))) {
        return { ok: false, reason: 'invalid' };
      }
      const at = now();
      await repo.updatePassword(adminId, await deps.hashPassword(newPassword), at);
      await repo.revokeAllSessions(adminId, at);
      await repo.invalidateResetTokens(adminId, at);
      // Session must be created strictly after passwordChangedAt.
      const { token, expiresAt } = await issueSession(adminId, ctx);
      return { ok: true, token, expiresAt };
    },

    /**
     * Creates a single-use reset token when the email matches the owner account.
     * Returns the raw token only to the caller (which emails it); callers must respond identically either way.
     */
    async requestPasswordReset(email: string): Promise<{ token: string; adminId: string } | null> {
      const admin = await repo.findAdminByEmail(email);
      if (!admin) return null;
      const at = now();
      await repo.invalidateResetTokens(admin.id, at);
      const token = generateToken();
      await repo.createResetToken(admin.id, hashToken(token), new Date(at.getTime() + RESET_TOKEN_TTL_MS));
      return { token, adminId: admin.id };
    },

    async resetPassword(token: string, newPassword: string): Promise<{ ok: boolean; adminId?: string }> {
      const at = now();
      const adminId = await repo.consumeResetToken(hashToken(token), at);
      if (!adminId) return { ok: false };
      await repo.updatePassword(adminId, await deps.hashPassword(newPassword), at);
      await repo.revokeAllSessions(adminId, at);
      return { ok: true, adminId };
    },

    listSessions(adminId: string): Promise<SessionRecord[]> {
      return repo.listActiveSessions(adminId, now());
    },
    revokeSession(adminId: string, sessionId: string): Promise<boolean> {
      return repo.revokeSession(sessionId, adminId, now());
    },
    revokeOtherSessions(adminId: string, currentSessionId: string): Promise<number> {
      return repo.revokeAllSessions(adminId, now(), currentSessionId);
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
