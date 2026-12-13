import mongoose from 'mongoose';

// Global safety defaults: reject unknown fields and sanitize query filters
// (strips $-prefixed operators from user-supplied filter values → NoSQL injection defence).
mongoose.set('strictQuery', true);
mongoose.set('sanitizeFilter', true);

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

const globalForMongoose = globalThis as unknown as { __mongoose?: Cache };
const cache: Cache = globalForMongoose.__mongoose ?? { conn: null, promise: null };
globalForMongoose.__mongoose = cache;

/** Returns a shared Mongoose connection (re-used across hot reloads and serverless invocations). */
export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017';
    const dbName = process.env.MONGODB_DB ?? 'future_os_portfolio';
    cache.promise = mongoose.connect(uri, {
      dbName,
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      autoIndex: process.env.NODE_ENV !== 'production',
    });
  }
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}

export async function disconnectDB(): Promise<void> {
  if (cache.conn) {
    await cache.conn.disconnect();
    cache.conn = null;
    cache.promise = null;
  }
}
