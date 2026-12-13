import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

/** Privacy-friendly page-view counter: no cookies, no IPs, one document per (day, path). */
const AnalyticsSchema = new Schema(
  {
    day: { type: String, required: true }, // YYYY-MM-DD (UTC)
    path: { type: String, required: true, maxlength: 200 },
    views: { type: Number, default: 0 },
  },
  { versionKey: false, strict: 'throw' },
);
AnalyticsSchema.index({ day: 1, path: 1 }, { unique: true });

export type AnalyticsDoc = InferSchemaType<typeof AnalyticsSchema>;
export const AnalyticsModel: Model<AnalyticsDoc> =
  (mongoose.models.Analytics as Model<AnalyticsDoc> | undefined) ?? mongoose.model<AnalyticsDoc>('Analytics', AnalyticsSchema);
