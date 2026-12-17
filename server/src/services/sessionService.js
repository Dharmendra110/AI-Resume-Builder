import mongoose from "mongoose";

import Session from "../models/Session.js";
import User from "../models/User.js";

import { env } from "../config/env.js";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  verifyAccessToken,
  hashToken,
} from "../utils/jwt.js";

import ApiError from "../utils/ApiError.js";

const invalidSession = () =>
  new ApiError(
    401,
    "Session is invalid or expired.",
    [],
    "INVALID_SESSION"
  );

export async function createSession(userId) {
  const sessionId =
    new mongoose.Types.ObjectId();

  const refreshToken =
    generateRefreshToken(
      userId,
      sessionId
    );

  const expiresAt = new Date(
    Date.now() +
    env.JWT_REFRESH_TTL_SECONDS * 1000
  );

  await Session.create({
    _id: sessionId,
    userId,

    refreshTokenHash:
      hashToken(refreshToken),

    expiresAt,
  });

  return {
    accessToken:
      generateAccessToken(userId, sessionId),

    refreshToken,

    refreshMaxAge:
      expiresAt.getTime() - Date.now(),
  };
}

export async function rotateSession(token) {
  if (!token) {
    throw invalidSession();
  }

  const payload =
    verifyRefreshToken(token);

  const session = await Session
    .findOne({
      _id: payload.sid,
      userId: payload.sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    })
    .select("+refreshTokenHash");

  if (!session) {
    throw invalidSession();
  }

  const incomingHash =
    hashToken(token);

  // Detect reuse of an old refresh token.

  if (
    session.refreshTokenHash !== incomingHash
  ) {
    await Session.updateOne(
      { _id: session._id },
      { $set: { revokedAt: new Date() } }
    );

    throw invalidSession();
  }

  const user = await User.findOne({
    _id: payload.sub,
    isActive: true,
  });

  if (!user) {
    await Session.updateOne(
      { _id: session._id },
      { $set: { revokedAt: new Date() } }
    );

    throw invalidSession();
  }

  // Absolute session lifetime:
  // refreshing cannot extend the original
  // session beyond its expiry date.

  const remainingSeconds = Math.floor(
    (
      session.expiresAt.getTime() -
      Date.now()
    ) / 1000
  );

  if (remainingSeconds <= 0) {
    throw invalidSession();
  }

  const refreshToken =
    generateRefreshToken(
      user._id,
      session._id,
      remainingSeconds
    );

  // Atomic compare-and-swap:
  // only one refresh request can rotate
  // a particular refresh token.

  const updated = await Session.updateOne(
    {
      _id: session._id,

      userId: user._id,

      refreshTokenHash: incomingHash,

      revokedAt: null,

      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        refreshTokenHash:
          hashToken(refreshToken),

        lastUsedAt: new Date(),
      },
    }
  );

  if (updated.modifiedCount !== 1) {
    throw new ApiError(
      409,
      "Another refresh request updated this session.",
      [],
      "REFRESH_CONFLICT"
    );
  }

  return {
    user,

    tokens: {
      accessToken:
        generateAccessToken(
          user._id,
          session._id
        ),

      refreshToken,

      refreshMaxAge:
        remainingSeconds * 1000,
    },
  };
}

export async function revokeSession(
  {
    refreshToken,
    accessToken,
  }
) {
  let payload = null;

  if (refreshToken) {
    try {
      payload =
        verifyRefreshToken(refreshToken);
    } catch {
      // Try the access token instead.
    }
  }

  if (!payload && accessToken) {
    try {
      payload =
        verifyAccessToken(accessToken);
    } catch {
      // Neither token is usable.
    }
  }

  if (payload) {
    await Session.updateOne(
      {
        _id: payload.sid,
        userId: payload.sub,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );
  }
}