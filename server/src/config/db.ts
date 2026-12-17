import mongoose from "mongoose";

let connection: Promise<typeof mongoose> | null = null;

export function connectDB() {
  if (!connection) {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is missing in .env");
    }

    connection = mongoose.connect(uri).catch((error) => {
      connection = null;
      throw error;
    });
  }

  return connection;
}