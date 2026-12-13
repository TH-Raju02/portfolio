import mongoose, { Schema, type Model } from 'mongoose';
import { addCollectionIndexes, collectionBaseFields } from '@/lib/database/schema-helpers';
import { PROFICIENCY_LABELS, SKILL_CATEGORIES } from './skill.schema';

const SkillMongoSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 60 },
    category: { type: String, enum: SKILL_CATEGORIES, required: true },
    proficiency: { type: String, enum: PROFICIENCY_LABELS, default: '' },
    note: { type: String, default: '' },
    ...collectionBaseFields,
  },
  { timestamps: true, strict: 'throw' },
);
addCollectionIndexes(SkillMongoSchema);
SkillMongoSchema.index({ category: 1, order: 1 });

export const SkillModel = (): Model<never> =>
  (mongoose.models.Skill as Model<never> | undefined) ??
  (mongoose.model('Skill', SkillMongoSchema) as unknown as Model<never>);
