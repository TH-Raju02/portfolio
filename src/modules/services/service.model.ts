import mongoose, { Schema, type Model } from 'mongoose';
import { ICON_KEYS } from '@/constants/icons';
import { addCollectionIndexes, collectionBaseFields } from '@/lib/database/schema-helpers';

const ServiceMongoSchema = new Schema(
  {
    title: { type: String, required: true, maxlength: 100 },
    description: { type: String, default: '' },
    icon: { type: String, enum: ICON_KEYS, default: 'code' },
    features: { type: [String], default: [] },
    ...collectionBaseFields,
  },
  { timestamps: true, strict: 'throw' },
);
addCollectionIndexes(ServiceMongoSchema);

export const ServiceModel = (): Model<never> =>
  (mongoose.models.Service as Model<never> | undefined) ??
  (mongoose.model('Service', ServiceMongoSchema) as unknown as Model<never>);
