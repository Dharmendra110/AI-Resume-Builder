import express from "express";
import cors from "cors";
import csrfProtection from "./middlewares/csrf.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";

import { corsOptions } from "./config/cors.js";

import requestId from "./middlewares/requestId.js";
import { noStore } from "./middlewares/noStore.js";

import requestLogger from "./middlewares/requestLogger.js";
import { requestTiming } from "./middlewares/requestTiming.js";

import { apiLimiter } from "./middlewares/rateLimiter.js";

import notFound from "./middlewares/notFound.js";

import errorHandler from "./middlewares/errorHandler.js";

import apiRoutes from "./routes/index.js";

import { legacyAIRoutes } from "./routes/aiRoutes.js";

import { liveHealth, readyHealth } from "./controllers/healthController.js";

const app = express();

// APPLICATION CONFIGURATION

app.disable("x-powered-by");

app.set("trust proxy", env.TRUST_PROXY_HOPS || false);

// REQUEST IDENTIFICATION AND LOGGING
app.use(requestId);
app.use(noStore);
app.use(requestTiming);
app.use(requestLogger);

// SECURITY MIDDLEWARES

app.use(
  helmet({
    strictTransportSecurity: env.NODE_ENV === "production" ? undefined : false,
  }),
);

app.use(cors(corsOptions));

// Render probes must not consume the shared client rate limit.
app.get("/health/live", liveHealth);
app.get("/health/ready", readyHealth);

// RATE LIMITING
app.use(apiLimiter);

// REQUEST BODY PARSING
app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: false,
    limit: "32kb",
    parameterLimit: 100,
  }),
);

app.use(cookieParser());

app.use(csrfProtection);

// HEALTH CHECKS

app.get("/", liveHealth);

// API ROUTES
app.use("/api/v1", apiRoutes);

// Temporary backward compatibility
app.use("/", legacyAIRoutes);

// ERROR HANDLING
app.use(notFound);
app.use(errorHandler);

export default app;
