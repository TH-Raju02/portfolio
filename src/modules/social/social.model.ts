import mongoose, { Schema, type Model } from 'mongoose';
import { SOCIAL_PLATFORMS } from '@/constants/icons';
import { addCollectionIndexes, collectionBaseFields } from '@/lib/database/schema-helpers';

const SocialLinkMongoSchema = new Schema(
  {
    platform: { type: String, enum: SOCIAL_PLATFORMS, required: true },
    label: { type: String, default: '' },
    url: { type: String, required: true },
    handle: { type: String, default: '' },
    ...collectionBaseFields,
  },
  { timestamps: true, strict: 'throw' },
);
addCollectionIndexes(SocialLinkMongoSchema);

export const SocialLinkModel = (): Model<never> =>
  (mongoose.models.SocialLink as Model<never> | undefined) ??
  (mongoose.model('SocialLink', SocialLinkMongoSchema) as unknown as Model<never>);
