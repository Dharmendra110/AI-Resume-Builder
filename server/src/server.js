import { createServer } from "node:http";

import app from "./app.js";

import { env } from "./config/env.js";

import { connectDB, disconnectDB } from "./config/db.js";

import logger from "./utils/logger.js";
import "./models/index.js";
import {
  startRuntimeMonitor,
  stopRuntimeMonitor,
} from "./performance/runtimeMonitor.js";
import {
  startProductionReporter,
  stopProductionReporter,
} from "./performance/productionReporter.js";

const server = createServer(app);

server.requestTimeout = 30000;

server.headersTimeout = 15000;

server.keepAliveTimeout = 5000;

let isShuttingDown = false;

let exitCode = 0;

// =====================================
// GRACEFUL SHUTDOWN
// =====================================

async function shutdown(reason, code = 0) {
  exitCode = Math.max(exitCode, code);

  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  stopProductionReporter();
  stopRuntimeMonitor();

  logger.warn("Graceful shutdown started", {
    reason,
  });

  const forceShutdownTimer = setTimeout(() => {
    logger.error("Shutdown deadline exceeded");

    server.closeAllConnections?.();

    process.exit(1);
  }, env.SHUTDOWN_TIMEOUT_MS);

  try {
    // Stop accepting new connections
    // and wait for active requests.

    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    logger.info("HTTP server closed");

    // Database closes after active
    // HTTP requests have completed.

    await disconnectDB();

    logger.info("MongoDB connection closed");
  } catch (error) {
    exitCode = 1;

    logger.error("Graceful shutdown failed", {
      errorType: error.name,
    });
  } finally {
    clearTimeout(forceShutdownTimer);

    process.exit(exitCode);
  }
}

// =====================================
// PROCESS SIGNALS
// =====================================

process.on("SIGINT", () => shutdown("SIGINT"));

process.on("SIGTERM", () => shutdown("SIGTERM"));

// =====================================
// FATAL PROCESS ERRORS
// =====================================

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", {
    errorType: error.name,
  });

  void shutdown("uncaughtException", 1);
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", {
    errorType: reason instanceof Error ? reason.name : typeof reason,
  });

  void shutdown("unhandledRejection", 1);
});

// =====================================
// STARTUP
// =====================================

async function startServer() {
  try {
    await connectDB();

    if (isShuttingDown) {
      return;
    }

    await new Promise((resolve, reject) => {
      server.once("error", reject);

      server.listen(env.PORT, "0.0.0.0", () => {
        server.off("error", reject);

        resolve();
      });
    });

    startRuntimeMonitor();
    startProductionReporter();

    server.on("error", (error) => {
      logger.error("HTTP server error", {
        errorCode: error.code,
      });

      void shutdown("HTTP_SERVER_ERROR", 1);
    });

    logger.info("Server started successfully", {
      port: env.PORT,

      environment: env.NODE_ENV,

      aiEnabled: env.AI_ENABLED,
    });
  } catch (error) {
    logger.error("Server startup failed", {
      errorType: error.name,

      errorCode: error.code,
    });

    await shutdown("STARTUP_FAILURE", 1);
  }
}

void startServer();
