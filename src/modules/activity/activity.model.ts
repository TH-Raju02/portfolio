import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

export const ACTIVITY_KINDS = ['auth', 'content', 'security', 'system'] as const;

const ActivityLogSchema = new Schema(
  {
    kind: { type: String, enum: ACTIVITY_KINDS, required: true },
    action: { type: String, required: true, maxlength: 80 },
    entity: { type: String, default: '', maxlength: 60 },
    entityId: { type: String, default: '', maxlength: 60 },
    summary: { type: String, default: '', maxlength: 300 },
    success: { type: Boolean, default: true },
    ipHash: { type: String, default: '' },
    userAgent: { type: String, default: '', maxlength: 300 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
ActivityLogSchema.index({ createdAt: -1 });
ActivityLogSchema.index({ kind: 1, createdAt: -1 });
// Keep 180 days of history.
ActivityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180, name: 'ttl_createdAt' });

export type ActivityLogDoc = InferSchemaType<typeof ActivityLogSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
};
export const ActivityLogModel: Model<ActivityLogDoc> =
  (mongoose.models.ActivityLog as Model<ActivityLogDoc> | undefined) ??
  mongoose.model<ActivityLogDoc>('ActivityLog', ActivityLogSchema);
