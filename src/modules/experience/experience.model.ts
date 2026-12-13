import mongoose, { Schema, type Model } from 'mongoose';
import { addCollectionIndexes, collectionBaseFields, ImageRefMongoSchema } from '@/lib/database/schema-helpers';
import { EMPLOYMENT_TYPES } from './experience.schema';

const RoleMongoSchema = new Schema(
  {
    title: { type: String, required: true, maxlength: 120 },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, default: '' },
    start: { type: String, required: true },
    end: { type: String, default: '' },
    current: { type: Boolean, default: false },
    summary: { type: String, default: '' },
    responsibilities: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
  },
  { _id: true },
);

const ExperienceMongoSchema = new Schema(
  {
    company: { type: String, required: true, maxlength: 120 },
    companyNote: { type: String, default: '' },
    companyLogo: { type: ImageRefMongoSchema, default: null },
    website: { type: String, default: '' },
    location: { type: String, default: '' },
    roles: { type: [RoleMongoSchema], default: [] },
    ...collectionBaseFields,
  },
  { timestamps: true, strict: 'throw' },
);
addCollectionIndexes(ExperienceMongoSchema);

export const ExperienceModel = (): Model<never> =>
  (mongoose.models.Experience as Model<never> | undefined) ??
  (mongoose.model('Experience', ExperienceMongoSchema) as unknown as Model<never>);
