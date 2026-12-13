import mongoose, { Schema, type Model, type SchemaDefinition } from 'mongoose';
import { connectDB } from '@/lib/database/connection';
import { serialize } from '@/lib/utils';

/** A collection holding exactly one document (key = "main"), e.g. profile or site settings. */
export interface SingletonRepository<T> {
  get(): Promise<T | null>;
  upsert(data: Partial<T>): Promise<T>;
}

export function createSingletonModel(name: string, definition: SchemaDefinition): () => Model<Record<string, unknown>> {
  return () => {
    const existing = mongoose.models[name] as Model<Record<string, unknown>> | undefined;
    if (existing) return existing;
    const schema = new Schema(
      { key: { type: String, default: 'main', unique: true, immutable: true }, ...definition },
      { timestamps: true, strict: 'throw', minimize: false },
    );
    return mongoose.model(name, schema) as unknown as Model<Record<string, unknown>>;
  };
}

export function createSingletonRepository<T>(getModel: () => Model<Record<string, unknown>>): SingletonRepository<T> {
  return {
    async get() {
      await connectDB();
      const doc = await getModel().findOne({ key: 'main' }).select('-_id -__v -key -createdAt').lean();
      return doc ? serialize<T>(doc) : null;
    },
    async upsert(data) {
      await connectDB();
      const doc = await getModel()
        .findOneAndUpdate(
          { key: 'main' },
          { $set: data as Record<string, unknown>, $setOnInsert: { key: 'main' } },
          { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
        )
        .select('-_id -__v -key -createdAt')
        .lean();
      return serialize<T>(doc);
    },
  };
}
