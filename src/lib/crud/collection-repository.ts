import mongoose, { type Model } from 'mongoose';
import { connectDB } from '@/lib/database/connection';
import { serialize } from '@/lib/utils';

export type BaseItem = {
  _id: string;
  order: number;
  status: 'draft' | 'published';
  sample: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ListOptions = { includeDrafts?: boolean };

/** Persistence contract shared by all orderable content collections. */
export interface CollectionRepository<TInput, TItem extends BaseItem> {
  list(opts?: ListOptions): Promise<TItem[]>;
  getById(id: string): Promise<TItem | null>;
  findOne(filter: Record<string, string | number | boolean>): Promise<TItem | null>;
  create(data: TInput): Promise<TItem>;
  update(id: string, data: TInput): Promise<TItem | null>;
  setStatus(id: string, status: BaseItem['status']): Promise<boolean>;
  softDelete(id: string): Promise<boolean>;
  reorder(ids: string[]): Promise<void>;
  count(opts?: ListOptions): Promise<number>;
  countSamples(): Promise<number>;
}

/**
 * Mongoose implementation. `data` has already been parsed by a strict Zod schema, so only
 * allow-listed fields ever reach the database (mass-assignment protection).
 */
export function createCollectionRepository<TInput extends object, TItem extends BaseItem>(
  getModel: () => Model<never>,
): CollectionRepository<TInput, TItem> {
  const live = (opts?: ListOptions) => (opts?.includeDrafts ? { deletedAt: null } : { deletedAt: null, status: 'published' });
  const valid = (id: string) => mongoose.isValidObjectId(id);
  const M = () => getModel() as unknown as Model<Record<string, unknown>>;

  return {
    async list(opts) {
      await connectDB();
      const docs = await M().find(live(opts)).sort({ order: 1, createdAt: 1 }).lean();
      return serialize<TItem[]>(docs);
    },
    async getById(id) {
      if (!valid(id)) return null;
      await connectDB();
      const doc = await M().findOne({ _id: id, deletedAt: null }).lean();
      return doc ? serialize<TItem>(doc) : null;
    },
    async findOne(filter) {
      await connectDB();
      const doc = await M().findOne({ ...filter, deletedAt: null }).lean();
      return doc ? serialize<TItem>(doc) : null;
    },
    async create(data) {
      await connectDB();
      const last = await M().findOne({ deletedAt: null }).sort({ order: -1 }).select('order').lean();
      const doc = await M().create({ ...data, order: Number(last?.order ?? -1) + 1 });
      return serialize<TItem>(doc.toObject());
    },
    async update(id, data) {
      if (!valid(id)) return null;
      await connectDB();
      const doc = await M()
        .findOneAndUpdate({ _id: id, deletedAt: null }, { $set: data }, { returnDocument: 'after', runValidators: true })
        .lean();
      return doc ? serialize<TItem>(doc) : null;
    },
    async setStatus(id, status) {
      if (!valid(id)) return false;
      await connectDB();
      const r = await M().updateOne({ _id: id, deletedAt: null }, { $set: { status } });
      return r.matchedCount > 0;
    },
    async softDelete(id) {
      if (!valid(id)) return false;
      await connectDB();
      const r = await M().updateOne({ _id: id, deletedAt: null }, { $set: { deletedAt: new Date() } });
      return r.modifiedCount > 0;
    },
    async reorder(ids) {
      await connectDB();
      const ops = ids
        .filter(valid)
        .map((id, index) => ({ updateOne: { filter: { _id: new mongoose.Types.ObjectId(id) }, update: { $set: { order: index } } } }));
      if (ops.length) await M().bulkWrite(ops);
    },
    async count(opts) {
      await connectDB();
      return M().countDocuments(live(opts));
    },
    async countSamples() {
      await connectDB();
      return M().countDocuments({ deletedAt: null, sample: true });
    },
  };
}
