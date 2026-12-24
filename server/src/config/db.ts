import mongoose from "mongoose";

declare global {
  var __mongoosePromise: Promise<typeof mongoose> | undefined;
}

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!globalThis.__mongoosePromise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is missing in Vercel/environment variables");
    }

    globalThis.__mongoosePromise = mongoose
      .connect(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      })
      .catch((error) => {
        globalThis.__mongoosePromise = undefined;
        throw error;
      });
  }

  return globalThis.__mongoosePromise;
}