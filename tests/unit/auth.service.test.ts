import { beforeEach, describe, expect, it } from 'vitest';
import { LOGIN_LOCKOUT_MS, SESSION_ABSOLUTE_TIMEOUT_MS, SESSION_IDLE_TIMEOUT_MS, SESSION_TOUCH_INTERVAL_MS } from '@/lib/auth/config';
import { hashToken } from '@/lib/auth/tokens';
import type { AdminRecord, AuthRepository, SessionRecord } from '@/modules/auth/auth.repository';
import { createAuthService } from '@/modules/auth/auth.service';

/** In-memory AuthRepository: the service is tested without a database or real hashing. */
function fakeRepo() {
  const admins = new Map<string, AdminRecord>();
  const sessions = new Map<string, SessionRecord & { tokenHash: string }>();
  const resets: { tokenHash: string; adminId: string; expiresAt: Date; usedAt: Date | null }[] = [];
  let n = 0;
  const repo: AuthRepository = {
    async findAdminByEmail(email) { return [...admins.values()].find((a) => a.email === email) ?? null; },
    async findAdminById(id) { return admins.get(id) ?? null; },
    async countAdmins() { return admins.size; },
    async createAdmin(email, passwordHash) {
      const id = `a${++n}`;
      admins.set(id, { id, email, passwordHash, passwordChangedAt: new Date(0), failedLoginCount: 0, lockedUntil: null, lastLoginAt: null });
      return id;
    },
    async recordFailedLogin(id, lockUntil) {
      const a = admins.get(id)!;
      a.failedLoginCount += 1;
      if (lockUntil) a.lockedUntil = lockUntil;
      return a.failedLoginCount;
    },
    async recordSuccessfulLogin(id, at) { Object.assign(admins.get(id)!, { failedLoginCount: 0, lockedUntil: null, lastLoginAt: at }); },
    async updatePassword(id, passwordHash, at) { Object.assign(admins.get(id)!, { passwordHash, passwordChangedAt: at }); },
    async createSession(s) {
      const id = `s${++n}`;
      sessions.set(id, { ...s, id, createdAt: s.lastSeenAt, revokedAt: null });
      return id;
    },
    async findSessionByTokenHash(h) { return [...sessions.values()].find((s) => s.tokenHash === h) ?? null; },
    async touchSession(id, at, expiresAt) { Object.assign(sessions.get(id)!, { lastSeenAt: at, expiresAt }); },
    async revokeSession(id, adminId, at) {
      const s = sessions.get(id);
      if (!s || s.adminId !== adminId || s.revokedAt) return false;
      s.revokedAt = at;
      return true;
    },
    async revokeAllSessions(adminId, at, exceptId) {
      let c = 0;
      for (const s of sessions.values()) if (s.adminId === adminId && !s.revokedAt && s.id !== exceptId) { s.revokedAt = at; c++; }
      return c;
    },
    async listActiveSessions(adminId, now) { return [...sessions.values()].filter((s) => s.adminId === adminId && !s.revokedAt && s.expiresAt > now); },
    async createResetToken(adminId, tokenHash, expiresAt) { resets.push({ adminId, tokenHash, expiresAt, usedAt: null }); },
    async consumeResetToken(tokenHash, now) {
      const t = resets.find((r) => r.tokenHash === tokenHash && !r.usedAt && r.expiresAt > now);
      if (!t) return null;
      t.usedAt = now;
      return t.adminId;
    },
    async invalidateResetTokens(adminId, at) { for (const r of resets) if (r.adminId === adminId && !r.usedAt) r.usedAt = at; },
  };
  return { repo, admins, sessions };
}

const ctx = { ipHash: 'ip', userAgent: 'test' };
let clock: Date;
let state: ReturnType<typeof fakeRepo>;
let svc: ReturnType<typeof createAuthService>;
let burned = 0;
let adminId: string;

beforeEach(async () => {
  clock = new Date('2026-06-01T10:00:00Z');
  burned = 0;
  state = fakeRepo();
  svc = createAuthService({
    repo: state.repo,
    hashPassword: async (p) => `h:${p}`,
    verifyPassword: async (h, p) => h === `h:${p}`,
    burnPasswordCheck: async () => { burned++; },
    now: () => clock,
  });
  adminId = await state.repo.createAdmin('owner@example.com', 'h:Correct-Horse-9!');
});
const advance = (ms: number) => { clock = new Date(clock.getTime() + ms); };

describe('login', () => {
  it('issues an opaque token and stores only its hash', async () => {
    const r = await svc.login('owner@example.com', 'Correct-Horse-9!', ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.token.length).toBeGreaterThanOrEqual(43);
    const stored = [...state.sessions.values()][0]!;
    expect(stored.tokenHash).toBe(hashToken(r.token));
    expect(JSON.stringify(stored)).not.toContain(r.token);
  });

  it('gives the same "invalid" result for unknown email and wrong password, and still spends hashing time', async () => {
    expect(await svc.login('nobody@example.com', 'x', ctx)).toEqual({ ok: false, reason: 'invalid' });
    expect(burned).toBe(1);
    expect(await svc.login('owner@example.com', 'wrong', ctx)).toEqual({ ok: false, reason: 'invalid' });
  });

  it('locks the account after 5 failures — even the correct password is refused until the lock expires', async () => {
    for (let i = 0; i < 4; i++) expect((await svc.login('owner@example.com', 'bad', ctx)).ok).toBe(false);
    expect(await svc.login('owner@example.com', 'bad', ctx)).toEqual({ ok: false, reason: 'locked' });
    expect(await svc.login('owner@example.com', 'Correct-Horse-9!', ctx)).toEqual({ ok: false, reason: 'locked' });
    advance(LOGIN_LOCKOUT_MS + 1000);
    expect((await svc.login('owner@example.com', 'Correct-Horse-9!', ctx)).ok).toBe(true);
  });
});

describe('sessions', () => {
  async function signIn() {
    const r = await svc.login('owner@example.com', 'Correct-Horse-9!', ctx);
    if (!r.ok) throw new Error('login failed');
    return r.token;
  }

  it('validates, rejects garbage and forged tokens', async () => {
    const t = await signIn();
    expect((await svc.validateSession(t))?.adminId).toBe(adminId);
    expect(await svc.validateSession(undefined)).toBeNull();
    expect(await svc.validateSession('short')).toBeNull();
    expect(await svc.validateSession(`${t.slice(0, -2)}xx`)).toBeNull();
  });

  it('expires after the idle timeout', async () => {
    const t = await signIn();
    advance(SESSION_IDLE_TIMEOUT_MS + 1);
    expect(await svc.validateSession(t)).toBeNull();
  });

  it('slides with activity but never beyond the absolute timeout', async () => {
    const t = await signIn();
    for (let elapsed = 0; elapsed < SESSION_ABSOLUTE_TIMEOUT_MS - SESSION_IDLE_TIMEOUT_MS; elapsed += SESSION_TOUCH_INTERVAL_MS * 6) {
      advance(SESSION_TOUCH_INTERVAL_MS * 6);
      expect(await svc.validateSession(t)).not.toBeNull();
    }
    advance(SESSION_IDLE_TIMEOUT_MS);
    expect(await svc.validateSession(t)).toBeNull();
  });

  it('logout revokes the session', async () => {
    const t = await signIn();
    await svc.logout(t);
    expect(await svc.validateSession(t)).toBeNull();
  });

  it('revokeOtherSessions keeps only the current one', async () => {
    const a = await signIn();
    const b = await signIn();
    const current = (await svc.validateSession(a))!;
    expect(await svc.revokeOtherSessions(adminId, current.sessionId)).toBe(1);
    expect(await svc.validateSession(a)).not.toBeNull();
    expect(await svc.validateSession(b)).toBeNull();
  });
});

describe('password change and reset', () => {
  it('changePassword requires the current password and signs out every old session', async () => {
    const r = await svc.login('owner@example.com', 'Correct-Horse-9!', ctx);
    if (!r.ok) throw new Error();
    expect((await svc.changePassword(adminId, 'wrong', 'New-Password-12!', ctx)).ok).toBe(false);
    advance(1000);
    const changed = await svc.changePassword(adminId, 'Correct-Horse-9!', 'New-Password-12!', ctx);
    expect(changed.ok).toBe(true);
    expect(await svc.validateSession(r.token)).toBeNull();
    if (changed.ok) expect(await svc.validateSession(changed.token)).not.toBeNull();
  });

  it('reset tokens are single-use, expire, and revoke sessions', async () => {
    expect(await svc.requestPasswordReset('nobody@example.com')).toBeNull();
    const r = await svc.login('owner@example.com', 'Correct-Horse-9!', ctx);
    const issued = (await svc.requestPasswordReset('owner@example.com'))!;
    advance(1000);
    expect((await svc.resetPassword(issued.token, 'Brand-New-Pass1!')).ok).toBe(true);
    expect((await svc.resetPassword(issued.token, 'Another-Pass12!')).ok).toBe(false);
    if (r.ok) expect(await svc.validateSession(r.token)).toBeNull();

    const late = (await svc.requestPasswordReset('owner@example.com'))!;
    advance(31 * 60 * 1000);
    expect((await svc.resetPassword(late.token, 'Brand-New-Pass2!')).ok).toBe(false);
  });

  it('a new reset request invalidates the previous link', async () => {
    const first = (await svc.requestPasswordReset('owner@example.com'))!;
    await svc.requestPasswordReset('owner@example.com');
    expect((await svc.resetPassword(first.token, 'Brand-New-Pass1!')).ok).toBe(false);
  });
});
