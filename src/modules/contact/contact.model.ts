import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const ContactMessageSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, maxlength: 254 },
    subject: { type: String, default: '', maxlength: 160 },
    message: { type: String, required: true, maxlength: 5000 },
    ipHash: { type: String, default: '' },
    read: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, strict: 'throw' },
);
ContactMessageSchema.index({ deletedAt: 1, read: 1, createdAt: -1 });

export type ContactMessageDoc = InferSchemaType<typeof ContactMessageSchema> & { _id: mongoose.Types.ObjectId };
export const ContactMessageModel: Model<ContactMessageDoc> =
  (mongoose.models.ContactMessage as Model<ContactMessageDoc> | undefined) ??
  mongoose.model<ContactMessageDoc>('ContactMessage', ContactMessageSchema);
