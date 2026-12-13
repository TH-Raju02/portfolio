import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

/* ── Admin (single owner) ───────────────────────────────────── */
const AdminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, default: () => new Date() },
    failedLoginCount: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);
export type AdminDoc = InferSchemaType<typeof AdminSchema> & { _id: mongoose.Types.ObjectId };
export const AdminModel: Model<AdminDoc> =
  (mongoose.models.Admin as Model<AdminDoc> | undefined) ?? mongoose.model<AdminDoc>('Admin', AdminSchema);

/* ── Session ─────────────────────────────────────────────────── */
const SessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    adminId: { type: Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
    ipHash: { type: String, default: '' },
    userAgent: { type: String, default: '', maxlength: 300 },
    lastSeenAt: { type: Date, default: () => new Date() },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export type SessionDoc = InferSchemaType<typeof SessionSchema> & { _id: mongoose.Types.ObjectId; createdAt: Date };
export const SessionModel: Model<SessionDoc> =
  (mongoose.models.Session as Model<SessionDoc> | undefined) ?? mongoose.model<SessionDoc>('Session', SessionSchema);

/* ── Password reset token (single-use) ──────────────────────── */
const ResetTokenSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    adminId: { type: Schema.Types.ObjectId, ref: 'Admin', required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true },
);
ResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export type ResetTokenDoc = InferSchemaType<typeof ResetTokenSchema> & { _id: mongoose.Types.ObjectId };
export const ResetTokenModel: Model<ResetTokenDoc> =
  (mongoose.models.PasswordResetToken as Model<ResetTokenDoc> | undefined) ??
  mongoose.model<ResetTokenDoc>('PasswordResetToken', ResetTokenSchema);
