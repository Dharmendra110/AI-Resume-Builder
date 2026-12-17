import morgan from "morgan";

import { env } from "../config/env.js";

import logger from "../utils/logger.js";

morgan.token("request-id", (req) => req.requestId || "-");

morgan.token("safe-path", (req) => req.originalUrl.split("?")[0]);

const format = [
  ":request-id",
  ":method",
  ":safe-path",
  ":status",
  ":response-time ms",
].join(" ");

export const requestLogger = morgan(format, {
  skip: () => env.NODE_ENV === "test",

  stream: {
    write(message) {
      logger.info("HTTP request", {
        request: message.trim(),
      });
    },
  },
});

export default requestLogger;
