import mongoose from 'mongoose';
import { Readable } from 'node:stream';
import { connectDB } from './connection';

export type BucketName = 'media' | 'resumes';

async function bucket(name: BucketName) {
  const conn = await connectDB();
  const db = conn.connection.db;
  if (!db) throw new Error('Database not connected');
  return new mongoose.mongo.GridFSBucket(db, { bucketName: name });
}

export async function putFile(
  name: BucketName,
  filename: string,
  data: Buffer,
  metadata: Record<string, unknown>,
): Promise<string> {
  const b = await bucket(name);
  return new Promise((resolve, reject) => {
    const upload = b.openUploadStream(filename, { metadata });
    Readable.from(data)
      .pipe(upload)
      .on('error', reject)
      .on('finish', () => resolve(upload.id.toString()));
  });
}

export type StoredFile = {
  data: Buffer;
  length: number;
  contentType: string;
  filename: string;
  uploadDate: Date;
};

export async function getFile(name: BucketName, id: string): Promise<StoredFile | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  const b = await bucket(name);
  const _id = new mongoose.Types.ObjectId(id);
  const [info] = await b.find({ _id }).limit(1).toArray();
  if (!info) return null;
  const chunks: Buffer[] = [];
  for await (const chunk of b.openDownloadStream(_id)) chunks.push(chunk as Buffer);
  return {
    data: Buffer.concat(chunks),
    length: info.length,
    contentType: String(info.metadata?.contentType ?? 'application/octet-stream'),
    filename: info.filename,
    uploadDate: info.uploadDate,
  };
}

export async function deleteFile(name: BucketName, id: string): Promise<void> {
  if (!mongoose.isValidObjectId(id)) return;
  const b = await bucket(name);
  try {
    await b.delete(new mongoose.Types.ObjectId(id));
  } catch {
    /* already gone */
  }
}
