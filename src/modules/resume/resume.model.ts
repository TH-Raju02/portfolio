import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const ResumeSchema = new Schema(
  {
    fileId: { type: String, required: true },
    filename: { type: String, required: true, maxlength: 120 },
    size: { type: Number, required: true },
    visibility: { type: String, enum: ['public', 'hidden'], default: 'public' },
    isActive: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, strict: 'throw' },
);
ResumeSchema.index({ isActive: 1, deletedAt: 1 });

export type ResumeDoc = InferSchemaType<typeof ResumeSchema> & { _id: mongoose.Types.ObjectId };
export const ResumeModel: Model<ResumeDoc> =
  (mongoose.models.Resume as Model<ResumeDoc> | undefined) ?? mongoose.model<ResumeDoc>('Resume', ResumeSchema);
