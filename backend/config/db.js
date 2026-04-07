import mongoose from "mongoose";

const DEFAULT_OPTIONS = {
  maxPoolSize: 10,
  minPoolSize: 2,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

let cachedConnection = global.mongooseConnection;

if (!cachedConnection) {
  cachedConnection = global.mongooseConnection = {
    conn: null,
    promise: null,
  };
}

export const connectDB = async () => {
  if (cachedConnection.conn) {
    return cachedConnection.conn;
  }

  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not defined in the environment.");
  }

  if (!cachedConnection.promise) {
    mongoose.set("strictQuery", true);

    cachedConnection.promise = mongoose
      .connect(mongoUri, DEFAULT_OPTIONS)
      .then((mongooseInstance) => mongooseInstance.connection)
      .catch((error) => {
        cachedConnection.promise = null;
        throw error;
      });
  }

  cachedConnection.conn = await cachedConnection.promise;
  return cachedConnection.conn;
};
