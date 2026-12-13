import mongoose, { Schema, type Model } from 'mongoose';
import { addCollectionIndexes, collectionBaseFields, ImageRefMongoSchema } from '@/lib/database/schema-helpers';

const AchievementMongoSchema = new Schema(
  {
    title: { type: String, required: true, maxlength: 160 },
    issuer: { type: String, default: '' },
    date: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: ImageRefMongoSchema, default: null },
    url: { type: String, default: '' },
    ...collectionBaseFields,
  },
  { timestamps: true, strict: 'throw' },
);
addCollectionIndexes(AchievementMongoSchema);

export const AchievementModel = (): Model<never> =>
  (mongoose.models.Achievement as Model<never> | undefined) ??
  (mongoose.model('Achievement', AchievementMongoSchema) as unknown as Model<never>);
