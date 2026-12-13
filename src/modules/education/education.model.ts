import mongoose, { Schema, type Model } from 'mongoose';
import { addCollectionIndexes, collectionBaseFields, ImageRefMongoSchema } from '@/lib/database/schema-helpers';

const EducationMongoSchema = new Schema(
  {
    institution: { type: String, required: true, maxlength: 160 },
    degree: { type: String, required: true, maxlength: 160 },
    department: { type: String, default: '' },
    location: { type: String, default: '' },
    startYear: { type: String, default: '' },
    endYear: { type: String, default: '' },
    expectedGraduation: { type: String, default: '' },
    inProgress: { type: Boolean, default: false },
    result: { type: String, default: '' },
    achievements: { type: [String], default: [] },
    coursework: { type: [String], default: [] },
    logo: { type: ImageRefMongoSchema, default: null },
    ...collectionBaseFields,
  },
  { timestamps: true, strict: 'throw' },
);
addCollectionIndexes(EducationMongoSchema);

export const EducationModel = (): Model<never> =>
  (mongoose.models.Education as Model<never> | undefined) ??
  (mongoose.model('Education', EducationMongoSchema) as unknown as Model<never>);
