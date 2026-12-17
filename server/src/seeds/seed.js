import { env } from "../config/env.js";

import {
  connectDB,
  disconnectDB,
} from "../config/db.js";

import {
  User,
  Resume,
  AIHistory,
} from "../models/index.js";

import {
  hashPassword,
} from "../utils/password.js";

import {
  createSampleResume,
  DEMO_RESUME_ID,
} from "./sampleResume.js";

import {
  mapClientResumeToCreate,
} from "../mappers/resumeMapper.js";

import logger from "../utils/logger.js";


async function seedDatabase() {
  if (
    env.NODE_ENV === "production"
  ) {
    throw new Error(
      "Database seeding is disabled in production."
    );
  }

  const demoPassword =
    process.env.SEED_USER_PASSWORD;

  if (
    typeof demoPassword !== "string" ||
    demoPassword.length < 12
  ) {
    throw new Error(
      "Set a development seed password of at least 12 characters."
    );
  }

  try {
    await connectDB();

    await User.createIndexes();

    await Resume.createIndexes();

    await AIHistory.createIndexes();

    // =============================
    // DEMO USER
    // =============================

    const email =
      "demo@example.com";

    let user =
      await User.findOne({ email });

    if (!user) {
      const password =
        await hashPassword(
          demoPassword
        );

      user = await User.create({
        name: "Demo User",

        email,

        password,

        role: "user",
      });

      logger.info(
        "Demo user created"
      );

    } else {
      logger.info(
        "Demo user already exists"
      );
    }


    // =============================
    // DEMO RESUME
    // =============================

    let resume =
      await Resume.findOne({
        userId: user._id,

        clientId: DEMO_RESUME_ID,
      });

    if (!resume) {
      const sample =
        createSampleResume();

      resume = await Resume.create(
        mapClientResumeToCreate(
          sample,
          user._id
        )
      );

      logger.info(
        "Sample resume created",

        {
          resumeId:
            resume.clientId,
        }
      );

    } else {
      logger.info(
        "Sample resume already exists"
      );
    }


    // =============================
    // DEMO AI HISTORY
    // =============================

    const requestId =
      `seed-${resume._id}`;

    const existingHistory =
      await AIHistory.findOne({
        requestId,
      });

    if (!existingHistory) {
      await AIHistory.create({
        userId: user._id,

        resumeId: resume._id,

        requestId,

        task: "improve_text",

        section: "projects",

        provider: "gemini",

        model: "demo-model",

        status: "success",

        durationMs: 1250,

        usage: {
          inputTokens: 300,

          outputTokens: 100,

          totalTokens: 400,
        },
      });

      logger.info(
        "Sample AI history created"
      );
    }

    logger.info(
      "Database seeding completed"
    );

  } finally {
    await disconnectDB();
  }
}


seedDatabase().catch((error) => {
  logger.error(
    "Database seeding failed",

    {
      errorType: error.name,

      errorCode: error.code,
    }
  );

  process.exitCode = 1;
});