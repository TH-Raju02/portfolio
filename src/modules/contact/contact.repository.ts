import mongoose from 'mongoose';
import { connectDB } from '@/lib/database/connection';
import { serialize } from '@/lib/utils';
import { ContactMessageModel } from './contact.model';
import type { ContactMessageItem } from './contact.schema';

export const contactRepository = {
  async create(data: { name: string; email: string; subject: string; message: string; ipHash: string }) {
    await connectDB();
    const d = await ContactMessageModel.create(data);
    return String(d._id);
  },
  async list(opts: { page?: number; limit?: number; filter?: 'all' | 'unread' | 'read' } = {}) {
    await connectDB();
    const limit = Math.min(Math.max(opts.limit ?? 20, 1), 100);
    const page = Math.max(opts.page ?? 1, 1);
    const filter: Record<string, unknown> = { deletedAt: null };
    if (opts.filter === 'unread') filter.read = false;
    if (opts.filter === 'read') filter.read = true;
    const [items, total] = await Promise.all([
      ContactMessageModel.find(filter)
        .select('-ipHash -__v')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ContactMessageModel.countDocuments(filter),
    ]);
    return { items: serialize<ContactMessageItem[]>(items), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  },
  async setRead(id: string, read: boolean) {
    if (!mongoose.isValidObjectId(id)) return false;
    await connectDB();
    const r = await ContactMessageModel.updateOne({ _id: id, deletedAt: null }, { $set: { read } });
    return r.matchedCount > 0;
  },
  async softDelete(id: string) {
    if (!mongoose.isValidObjectId(id)) return false;
    await connectDB();
    const r = await ContactMessageModel.updateOne({ _id: id, deletedAt: null }, { $set: { deletedAt: new Date() } });
    return r.modifiedCount > 0;
  },
  async counts() {
    await connectDB();
    const [total, unread] = await Promise.all([
      ContactMessageModel.countDocuments({ deletedAt: null }),
      ContactMessageModel.countDocuments({ deletedAt: null, read: false }),
    ]);
    return { total, unread };
  },
};
