import { env } from "../config/env.js";

function writeLog(
  level,
  message,
  metadata = {}
) {
  const entry = {
    timestamp:
      new Date().toISOString(),

    level,

    message,

    ...metadata,
  };

  if (env.NODE_ENV === "production") {
    const output = JSON.stringify(entry);

    if (level === "error") {
      console.error(output);
    } else if (level === "warn") {
      console.warn(output);
    } else {
      console.log(output);
    }

    return;
  }

  const prefix =
    `[${entry.timestamp}] [${level.toUpperCase()}]`;

  if (level === "error") {
    console.error(
      prefix,
      message,
      metadata
    );
  } else if (level === "warn") {
    console.warn(
      prefix,
      message,
      metadata
    );
  } else {
    console.log(
      prefix,
      message,
      metadata
    );
  }
}

export const logger = {
  info: (message, metadata) =>
    writeLog(
      "info",
      message,
      metadata
    ),

  warn: (message, metadata) =>
    writeLog(
      "warn",
      message,
      metadata
    ),

  error: (message, metadata) =>
    writeLog(
      "error",
      message,
      metadata
    ),
};

export default logger;