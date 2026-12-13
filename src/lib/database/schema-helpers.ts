import { Schema } from 'mongoose';

/** Embedded image reference (no _id). */
export const ImageRefMongoSchema = new Schema(
  {
    url: { type: String, default: '' },
    provider: { type: String, enum: ['imgbb', 'gridfs', 'static'], default: 'static' },
    id: { type: String, default: '' },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    deleteUrl: { type: String },
  },
  { _id: false },
);

/** Fields every collection item has: ordering, draft/publish, sample marker, soft delete. */
export const collectionBaseFields = {
  order: { type: Number, default: 0 },
  status: { type: String, enum: ['draft', 'published'], default: 'published' },
  sample: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
} as const;

export function addCollectionIndexes(schema: Schema) {
  schema.index({ deletedAt: 1, status: 1, order: 1 });
}
