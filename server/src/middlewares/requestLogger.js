import morgan from "morgan";

import { env } from "../config/env.js";

import logger from "../utils/logger.js";
import { requestGroup } from "./requestTiming.js";

morgan.token("request-id", (req) => req.requestId || "-");

morgan.token("safe-path", (req) => requestGroup(req.path));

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
