import AIQuota from "../../models/AIQuota.js";

import { aiConfig } from "../../config/ai.js";

import ApiError from "../../utils/ApiError.js";

function getQuotaWindow(now = new Date()) {
  const day = now.toISOString().slice(0, 10);

  const resetAt = new Date(`${day}T00:00:00.000Z`);

  resetAt.setUTCDate(resetAt.getUTCDate() + 1);

  const expiresAt = new Date(resetAt.getTime() + 2 * 24 * 60 * 60 * 1000);

  return {
    day,
    resetAt,
    expiresAt,
  };
}

export async function reserveAIQuota(userId) {
  const { day, resetAt, expiresAt } = getQuotaWindow();

  const limit = aiConfig.dailyUserLimit;

  const filter = {
    userId,
    day,
  };

  // Ensure today's counter exists.

  try {
    await AIQuota.updateOne(
      filter,

      {
        $setOnInsert: {
          userId,

          day,

          used: 0,

          expiresAt,
        },
      },

      { upsert: true },
    );
  } catch (error) {
    // Concurrent first requests may race
    // while creating the same counter.

    if (error.code !== 11000) {
      throw error;
    }
  }

  // Atomically consume one quota unit.

  const quota = await AIQuota.findOneAndUpdate(
    {
      ...filter,

      used: {
        $lt: limit,
      },
    },

    {
      $inc: {
        used: 1,
      },
    },

    {
      returnDocument: "after",
    },
  );

  if (!quota) {
    throw new ApiError(
      429,
      "Your daily AI request limit has been reached.",
      [],
      "AI_QUOTA_EXCEEDED",
    );
  }

  return {
    day,

    used: quota.used,

    limit,

    remaining: Math.max(0, limit - quota.used),

    resetAt,
  };
}

export async function getAIQuota(userId) {
  const { day, resetAt } = getQuotaWindow();

  const quota = await AIQuota.findOne({
    userId,
    day,
  }).lean();

  const used = quota?.used ?? 0;

  const limit = aiConfig.dailyUserLimit;

  return {
    day,
    used,
    limit,

    remaining: Math.max(0, limit - used),

    resetAt,
  };
}
