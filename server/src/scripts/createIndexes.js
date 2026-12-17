import { connectDB, disconnectDB } from "../config/db.js";

import {
  User,
  Resume,
  Session,
  AIHistory,
  AIQuota,
  ATSAnalysis,
} from "../models/index.js";

import logger from "../utils/logger.js";

const models = [User, Session, Resume, AIHistory, AIQuota, ATSAnalysis];

async function createIndexes() {
  try {
    await connectDB();

    for (const Model of models) {
      await Model.createIndexes();

      logger.info("Database indexes created", {
        model: Model.modelName,
      });
    }

    logger.info("All database indexes are ready.");
  } catch (error) {
    logger.error("Database index creation failed", {
      errorType: error.name,

      errorCode: error.code,
    });

    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

void createIndexes();
