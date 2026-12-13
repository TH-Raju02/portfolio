import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { connectDB, disconnectDB } from '@/lib/database/connection';
import { rateLimit, resetRateLimit } from '@/lib/security/rate-limit';
import { mongoAuthRepository as repo } from '@/modules/auth/auth.repository';
import { contactRepository } from '@/modules/contact/contact.repository';
import { skillRepository } from '@/modules/skills/skill.repository';
import { SkillSchema } from '@/modules/skills/skill.schema';

let server: MongoMemoryServer;

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  process.env.MONGODB_URI = server.getUri();
  process.env.MONGODB_DB = 'test';
  await connectDB();
});
afterAll(async () => {
  await disconnectDB();
  await server?.stop();
});

describe('auth repository (real MongoDB, global sanitizeFilter on)', () => {
  it('lists, revokes and expires sessions using trusted operator filters', async () => {
    const adminId = await repo.createAdmin('owner@example.com', 'hash');
    const now = new Date();
    const later = new Date(now.getTime() + 3_600_000);
    const a = await repo.createSession({ tokenHash: 'a'.repeat(64), adminId, ipHash: '', userAgent: '', lastSeenAt: now, expiresAt: later });
    await repo.createSession({ tokenHash: 'b'.repeat(64), adminId, ipHash: '', userAgent: '', lastSeenAt: now, expiresAt: later });
    await repo.createSession({ tokenHash: 'c'.repeat(64), adminId, ipHash: '', userAgent: '', lastSeenAt: now, expiresAt: new Date(now.getTime() - 1000) });

    expect(await repo.listActiveSessions(adminId, now)).toHaveLength(2);
    expect(await repo.revokeAllSessions(adminId, now, a)).toBe(2); // b + the expired one
    const active = await repo.listActiveSessions(adminId, now);
    expect(active.map((s) => s.id)).toEqual([a]);
  });

  it('consumes a reset token exactly once and never after expiry', async () => {
    const adminId = (await repo.findAdminByEmail('owner@example.com'))!.id;
    const now = new Date();
    await repo.createResetToken(adminId, 'r'.repeat(64), new Date(now.getTime() + 60_000));
    expect(await repo.consumeResetToken('r'.repeat(64), now)).toBe(adminId);
    expect(await repo.consumeResetToken('r'.repeat(64), now)).toBeNull();
    await repo.createResetToken(adminId, 'e'.repeat(64), new Date(now.getTime() - 1));
    expect(await repo.consumeResetToken('e'.repeat(64), now)).toBeNull();
  });

  it('neutralises NoSQL operator injection in lookups', async () => {
    // sanitizeFilter wraps the object in $eq, so it either fails to cast or matches nothing — never "any document".
    const safe = (p: Promise<unknown>) => p.then((v) => v, () => null);
    expect(await safe(repo.findAdminByEmail({ $ne: 'x' } as unknown as string))).toBeNull();
    expect(await safe(repo.findSessionByTokenHash({ $gt: '' } as unknown as string))).toBeNull();
  });
});

describe('rate limiter', () => {
  it('allows up to the limit, then blocks until reset', async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push((await rateLimit('test', 'ip1', 3, 60)).allowed);
    expect(results).toEqual([true, true, true, false]);
    expect((await rateLimit('test', 'ip2', 3, 60)).allowed).toBe(true);
    await resetRateLimit('test', 'ip1');
    expect((await rateLimit('test', 'ip1', 3, 60)).allowed).toBe(true);
  });
});

describe('collection repository', () => {
  it('creates in order, hides drafts publicly, soft-deletes and reorders', async () => {
    const mk = (name: string, status = 'published') => skillRepository.create(SkillSchema.parse({ name, category: 'Other', status }));
    const a = await mk('A');
    const b = await mk('B', 'draft');
    const c = await mk('C');
    expect((await skillRepository.list()).map((s) => s.name)).toEqual(['A', 'C']);
    expect(await skillRepository.count({ includeDrafts: true })).toBe(3);

    await skillRepository.reorder([c._id, b._id, a._id]);
    expect((await skillRepository.list({ includeDrafts: true })).map((s) => s.name)).toEqual(['C', 'B', 'A']);

    expect(await skillRepository.softDelete(a._id)).toBe(true);
    expect(await skillRepository.getById(a._id)).toBeNull();
    expect(await skillRepository.softDelete('not-an-id')).toBe(false);
    expect(await mongoose.connection.db!.collection('skills').countDocuments()).toBe(3); // soft, not hard
  });
});

describe('contact repository', () => {
  it('paginates, filters unread and never returns the IP hash', async () => {
    for (let i = 0; i < 25; i++) await contactRepository.create({ name: `N${i}`, email: 'a@b.co', subject: '', message: 'hello world', ipHash: 'secret-hash' });
    const p1 = await contactRepository.list({ page: 1, limit: 20 });
    expect(p1.items).toHaveLength(20);
    expect(p1.pages).toBe(2);
    expect(JSON.stringify(p1.items)).not.toContain('secret-hash');
    await contactRepository.setRead(p1.items[0]!._id, true);
    expect((await contactRepository.counts()).unread).toBe(24);
    expect((await contactRepository.list({ filter: 'read' })).total).toBe(1);
  });
});
