import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  lastAttemptTime?: number;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes cooldown

async function dbConnect(force = false): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!force && !cached.promise && cached.lastAttemptTime && (Date.now() - cached.lastAttemptTime < COOLDOWN_MS)) {
    throw new Error('Database connection in cooldown after recent connection failure.');
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    };

    cached.lastAttemptTime = Date.now();
    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    cached.lastAttemptTime = Date.now();
    throw e;
  }

  return cached.conn;
}

export default dbConnect;
