import mongoose from 'mongoose';
import { connectDB } from '@/lib/database/connection';
import { serialize } from '@/lib/utils';
import { ResumeModel } from './resume.model';

export type ResumeItem = {
  _id: string;
  fileId: string;
  filename: string;
  size: number;
  visibility: 'public' | 'hidden';
  isActive: boolean;
  createdAt: string;
};

export const resumeRepository = {
  async list(): Promise<ResumeItem[]> {
    await connectDB();
    return serialize(await ResumeModel.find({ deletedAt: null }).sort({ createdAt: -1 }).lean());
  },
  async getActive(): Promise<ResumeItem | null> {
    await connectDB();
    const d = await ResumeModel.findOne({ isActive: true, deletedAt: null }).lean();
    return d ? serialize(d) : null;
  },
  async getById(id: string): Promise<ResumeItem | null> {
    if (!mongoose.isValidObjectId(id)) return null;
    await connectDB();
    const d = await ResumeModel.findOne({ _id: id, deletedAt: null }).lean();
    return d ? serialize(d) : null;
  },
  /** Creates a new version and makes it the only active one. */
  async createActive(data: { fileId: string; filename: string; size: number; visibility: 'public' | 'hidden' }) {
    await connectDB();
    await ResumeModel.updateMany({ isActive: true }, { $set: { isActive: false } });
    const d = await ResumeModel.create({ ...data, isActive: true });
    return serialize<ResumeItem>(d.toObject());
  },
  async activate(id: string): Promise<boolean> {
    if (!mongoose.isValidObjectId(id)) return false;
    await connectDB();
    const exists = await ResumeModel.exists({ _id: id, deletedAt: null });
    if (!exists) return false;
    await ResumeModel.updateMany({ isActive: true }, { $set: { isActive: false } });
    await ResumeModel.updateOne({ _id: id }, { $set: { isActive: true } });
    return true;
  },
  async setVisibility(id: string, visibility: 'public' | 'hidden'): Promise<boolean> {
    if (!mongoose.isValidObjectId(id)) return false;
    await connectDB();
    const r = await ResumeModel.updateOne({ _id: id, deletedAt: null }, { $set: { visibility } });
    return r.matchedCount > 0;
  },
  async softDelete(id: string): Promise<ResumeItem | null> {
    if (!mongoose.isValidObjectId(id)) return null;
    await connectDB();
    const d = await ResumeModel.findOneAndUpdate(
      { _id: id, deletedAt: null },
      { $set: { deletedAt: new Date(), isActive: false } },
      { returnDocument: 'after', lean: true },
    );
    return d ? serialize(d) : null;
  },
  async count(): Promise<number> {
    await connectDB();
    return ResumeModel.countDocuments({ deletedAt: null });
  },
};
