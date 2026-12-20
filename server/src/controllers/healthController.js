import mongoose from "mongoose";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { createReadinessProbe } from "../performance/readinessProbe.js";

async function pingDatabase() {
  try {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
      return false;
    }

    await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 1500 });

    return true;
  } catch {
    return false;
  }
}

const cachedPing = createReadinessProbe(pingDatabase);
async function isDatabaseReady() {
  // A disconnected driver must never return a cached successful result.
  return mongoose.connection.readyState === 1 && (await cachedPing());
}

// =====================================
// VERSIONED API HEALTH
// =====================================

export function getHealth(req, res) {
  res.setHeader("Cache-Control", "no-store");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        status: "alive",
      },
      "API is running.",
    ),
  );
}

export async function getReadiness(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const ready = await isDatabaseReady();

  if (!ready) {
    throw new ApiError(503, "Service is not ready.", [], "SERVICE_NOT_READY");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        status: "ready",
        database: "connected",
      },
      "Service is ready.",
    ),
  );
}

// =====================================
// HOSTING HEALTH CHECKS
// =====================================

export function liveHealth(_req, res) {
  res.setHeader("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    status: "alive",
  });
}

export async function readyHealth(_req, res) {
  res.setHeader("Cache-Control", "no-store");

  const ready = await isDatabaseReady();

  return res.status(ready ? 200 : 503).json({
    success: ready,

    status: ready ? "ready" : "not_ready",

    database: ready ? "connected" : "unavailable",
  });
}
