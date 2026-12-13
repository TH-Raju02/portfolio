import mongoose from 'mongoose';
import { connectDB } from '@/lib/database/connection';
import { AdminModel, ResetTokenModel, SessionModel } from './auth.model';

export type AdminRecord = {
  id: string;
  email: string;
  passwordHash: string;
  passwordChangedAt: Date;
  failedLoginCount: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
};

export type SessionRecord = {
  id: string;
  adminId: string;
  ipHash: string;
  userAgent: string;
  createdAt: Date;
  lastSeenAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
};

/** Persistence contract for authentication — the service depends on this, not on Mongoose. */
export interface AuthRepository {
  findAdminByEmail(email: string): Promise<AdminRecord | null>;
  findAdminById(id: string): Promise<AdminRecord | null>;
  countAdmins(): Promise<number>;
  createAdmin(email: string, passwordHash: string): Promise<string>;
  recordFailedLogin(adminId: string, lockUntil: Date | null): Promise<number>;
  recordSuccessfulLogin(adminId: string, at: Date): Promise<void>;
  updatePassword(adminId: string, passwordHash: string, at: Date): Promise<void>;

  createSession(s: Omit<SessionRecord, 'id' | 'revokedAt' | 'createdAt'> & { tokenHash: string }): Promise<string>;
  findSessionByTokenHash(tokenHash: string): Promise<SessionRecord | null>;
  touchSession(id: string, at: Date, expiresAt: Date): Promise<void>;
  revokeSession(id: string, adminId: string, at: Date): Promise<boolean>;
  revokeAllSessions(adminId: string, at: Date, exceptId?: string): Promise<number>;
  listActiveSessions(adminId: string, now: Date): Promise<SessionRecord[]>;

  createResetToken(adminId: string, tokenHash: string, expiresAt: Date): Promise<void>;
  /** Atomically marks a valid, unused, unexpired token as used. Returns its adminId or null. */
  consumeResetToken(tokenHash: string, now: Date): Promise<string | null>;
  invalidateResetTokens(adminId: string, at: Date): Promise<void>;
}

const toAdmin = (d: Record<string, unknown> | null): AdminRecord | null =>
  d
    ? {
        id: String(d._id),
        email: String(d.email),
        passwordHash: String(d.passwordHash ?? ''),
        passwordChangedAt: (d.passwordChangedAt as Date) ?? new Date(0),
        failedLoginCount: Number(d.failedLoginCount ?? 0),
        lockedUntil: (d.lockedUntil as Date | null) ?? null,
        lastLoginAt: (d.lastLoginAt as Date | null) ?? null,
      }
    : null;

const toSession = (d: Record<string, unknown>): SessionRecord => ({
  id: String(d._id),
  adminId: String(d.adminId),
  ipHash: String(d.ipHash ?? ''),
  userAgent: String(d.userAgent ?? ''),
  createdAt: d.createdAt as Date,
  lastSeenAt: d.lastSeenAt as Date,
  expiresAt: d.expiresAt as Date,
  revokedAt: (d.revokedAt as Date | null) ?? null,
});

const oid = (id: string) => new mongoose.Types.ObjectId(id);
// Operator filters built by trusted server code must bypass the global sanitizeFilter.
const trusted = <T extends object>(f: T): T => mongoose.trusted(f) as T;

export const mongoAuthRepository: AuthRepository = {
  async findAdminByEmail(email) {
    await connectDB();
    return toAdmin(await AdminModel.findOne({ email }).select('+passwordHash').lean());
  },
  async findAdminById(id) {
    if (!mongoose.isValidObjectId(id)) return null;
    await connectDB();
    return toAdmin(await AdminModel.findById(id).select('+passwordHash').lean());
  },
  async countAdmins() {
    await connectDB();
    return AdminModel.countDocuments();
  },
  async createAdmin(email, passwordHash) {
    await connectDB();
    const doc = await AdminModel.create({ email, passwordHash, passwordChangedAt: new Date() });
    return String(doc._id);
  },
  async recordFailedLogin(adminId, lockUntil) {
    await connectDB();
    const doc = await AdminModel.findByIdAndUpdate(
      adminId,
      { $inc: { failedLoginCount: 1 }, ...(lockUntil ? { $set: { lockedUntil: lockUntil } } : {}) },
      { returnDocument: 'after', lean: true },
    );
    return Number(doc?.failedLoginCount ?? 0);
  },
  async recordSuccessfulLogin(adminId, at) {
    await connectDB();
    await AdminModel.updateOne({ _id: oid(adminId) }, { $set: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: at } });
  },
  async updatePassword(adminId, passwordHash, at) {
    await connectDB();
    await AdminModel.updateOne(
      { _id: oid(adminId) },
      { $set: { passwordHash, passwordChangedAt: at, failedLoginCount: 0, lockedUntil: null } },
    );
  },

  async createSession(s) {
    await connectDB();
    const doc = await SessionModel.create({ ...s, adminId: oid(s.adminId) });
    return String(doc._id);
  },
  async findSessionByTokenHash(tokenHash) {
    await connectDB();
    const d = await SessionModel.findOne({ tokenHash }).lean();
    return d ? toSession(d as unknown as Record<string, unknown>) : null;
  },
  async touchSession(id, at, expiresAt) {
    await connectDB();
    await SessionModel.updateOne({ _id: oid(id) }, { $set: { lastSeenAt: at, expiresAt } });
  },
  async revokeSession(id, adminId, at) {
    if (!mongoose.isValidObjectId(id)) return false;
    await connectDB();
    const r = await SessionModel.updateOne(
      { _id: oid(id), adminId: oid(adminId), revokedAt: null },
      { $set: { revokedAt: at, expiresAt: at } },
    );
    return r.modifiedCount > 0;
  },
  async revokeAllSessions(adminId, at, exceptId) {
    await connectDB();
    const filter = trusted({
      adminId: oid(adminId),
      revokedAt: null,
      ...(exceptId ? { _id: trusted({ $ne: oid(exceptId) }) } : {}),
    });
    const r = await SessionModel.updateMany(filter, { $set: { revokedAt: at, expiresAt: at } });
    return r.modifiedCount;
  },
  async listActiveSessions(adminId, now) {
    await connectDB();
    const docs = await SessionModel.find({ adminId: oid(adminId), revokedAt: null, expiresAt: trusted({ $gt: now }) })
      .sort({ lastSeenAt: -1 })
      .lean();
    return docs.map((d) => toSession(d as unknown as Record<string, unknown>));
  },

  async createResetToken(adminId, tokenHash, expiresAt) {
    await connectDB();
    await ResetTokenModel.create({ adminId: oid(adminId), tokenHash, expiresAt });
  },
  async consumeResetToken(tokenHash, now) {
    await connectDB();
    const d = await ResetTokenModel.findOneAndUpdate(
      { tokenHash, usedAt: null, expiresAt: trusted({ $gt: now }) },
      { $set: { usedAt: now } },
      { returnDocument: 'after', lean: true },
    );
    return d ? String(d.adminId) : null;
  },
  async invalidateResetTokens(adminId, at) {
    await connectDB();
    await ResetTokenModel.updateMany({ adminId: oid(adminId), usedAt: null }, { $set: { usedAt: at } });
  },
};
