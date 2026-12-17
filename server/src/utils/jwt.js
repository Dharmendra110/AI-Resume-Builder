import jwt from "jsonwebtoken";

import {
  randomUUID,
  createHash,
} from "node:crypto";

import mongoose from "mongoose";

import { env } from "../config/env.js";

import {
  JWT_ISSUER,
  JWT_AUDIENCE,
  TOKEN_TYPES,
} from "../constants/auth.js";

import ApiError from "./ApiError.js";

function signToken({
  userId,
  sessionId,
  type,
  secret,
  expiresIn,
}) {
  return jwt.sign(
    {
      sid: String(sessionId),
      type,
    },
    secret,
    {
      algorithm: "HS256",
      subject: String(userId),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      jwtid: randomUUID(),
      expiresIn,
    }
  );
}

export function generateAccessToken(
  userId,
  sessionId
) {
  return signToken({
    userId,
    sessionId,
    type: TOKEN_TYPES.ACCESS,
    secret: env.JWT_ACCESS_SECRET,
    expiresIn: env.JWT_ACCESS_TTL_SECONDS,
  });
}

export function generateRefreshToken(
  userId,
  sessionId,
  lifetime = env.JWT_REFRESH_TTL_SECONDS
) {
  return signToken({
    userId,
    sessionId,
    type: TOKEN_TYPES.REFRESH,
    secret: env.JWT_REFRESH_SECRET,
    expiresIn: lifetime,
  });
}

function verifyToken(token, secret, type) {
  try {
    const payload = jwt.verify(
      token,
      secret,
      {
        algorithms: ["HS256"],
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      }
    );

    if (
      typeof payload !== "object" ||
      payload.type !== type ||
      !mongoose.isObjectIdOrHexString(payload.sub) ||
      !mongoose.isObjectIdOrHexString(payload.sid)
    ) {
      throw new Error("Invalid token claims");
    }

    return payload;
  } catch {
    throw new ApiError(
      401,
      "Authentication is invalid or expired.",
      [],
      type === TOKEN_TYPES.ACCESS
        ? "INVALID_ACCESS_TOKEN"
        : "INVALID_REFRESH_TOKEN"
    );
  }
}

export function verifyAccessToken(token) {
  return verifyToken(
    token,
    env.JWT_ACCESS_SECRET,
    TOKEN_TYPES.ACCESS
  );
}

export function verifyRefreshToken(token) {
  return verifyToken(
    token,
    env.JWT_REFRESH_SECRET,
    TOKEN_TYPES.REFRESH
  );
}

export function hashToken(token) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}