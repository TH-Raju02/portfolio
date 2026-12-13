import mongoose, { Schema, type Model } from 'mongoose';
import { addCollectionIndexes, collectionBaseFields, ImageRefMongoSchema } from '@/lib/database/schema-helpers';

const CertificationMongoSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 160 },
    issuer: { type: String, required: true, maxlength: 160 },
    issueDate: { type: String, default: '' },
    credentialId: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: ImageRefMongoSchema, default: null },
    verifyUrl: { type: String, default: '' },
    ...collectionBaseFields,
  },
  { timestamps: true, strict: 'throw' },
);
addCollectionIndexes(CertificationMongoSchema);

export const CertificationModel = (): Model<never> =>
  (mongoose.models.Certification as Model<never> | undefined) ??
  (mongoose.model('Certification', CertificationMongoSchema) as unknown as Model<never>);
