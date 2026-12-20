import mongoose from "mongoose";

import { env } from "./env.js";

import logger from "../utils/logger.js";
import { getPoolOptions } from "./poolOptions.js";

// Disable command buffering
mongoose.set("bufferCommands", false);

// Connection event listeners
mongoose.connection.on("connected", () => {
  logger.info("MongoDB connected");
});

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected");
});

mongoose.connection.on("error", (error) => {
  logger.error("MongoDB connection error", {
    errorType: error.name,
  });
});

// Connect database
export async function connectDB() {
  const connection = await mongoose.connect(env.MONGODB_URI, {
    ...getPoolOptions(process.env),

    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,

    autoIndex: env.NODE_ENV !== "production",
  });

  logger.info("Database initialized", {
    database: connection.connection.name,
  });

  return connection;
}

// Disconnect database
export async function disconnectDB() {
  await mongoose.disconnect();
}

// Database health check
export function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}
