import mongoose, { Schema, type Model } from 'mongoose';
import { addCollectionIndexes, collectionBaseFields, ImageRefMongoSchema } from '@/lib/database/schema-helpers';

const ProjectMongoSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 120 },
    slug: { type: String, required: true, maxlength: 80 },
    summary: { type: String, required: true, maxlength: 300 },
    description: { type: String, default: '' },
    category: { type: String, required: true, maxlength: 60 },
    technologies: { type: [String], default: [] },
    role: { type: String, default: '' },
    challenges: { type: String, default: '' },
    solutions: { type: String, default: '' },
    results: { type: String, default: '' },
    thumbnail: { type: ImageRefMongoSchema, default: null },
    screenshots: { type: [ImageRefMongoSchema], default: [] },
    liveUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    year: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    ...collectionBaseFields,
  },
  { timestamps: true, strict: 'throw' },
);
addCollectionIndexes(ProjectMongoSchema);
// Unique among non-deleted projects only, so a soft-deleted slug can be reused.
ProjectMongoSchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
ProjectMongoSchema.index({ category: 1 });
ProjectMongoSchema.index({ featured: 1, order: 1 });

export const ProjectModel = (): Model<never> =>
  (mongoose.models.Project as Model<never> | undefined) ??
  (mongoose.model('Project', ProjectMongoSchema) as unknown as Model<never>);
