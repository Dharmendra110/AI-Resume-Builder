import User from "../models/User.js";

import Session from "../models/Session.js";

import { AUTH_COOKIES } from "../constants/auth.js";

import { verifyAccessToken } from "../utils/jwt.js";

import ApiError from "../utils/ApiError.js";

export async function authenticate(req, _res, next) {
  const token = req.cookies?.[AUTH_COOKIES.ACCESS];

  if (!token) {
    throw new ApiError(401, "Authentication is required.", [], "AUTH_REQUIRED");
  }

  const payload = verifyAccessToken(token);

  const [session, user] = await Promise.all([
    Session.findOne({
      _id: payload.sid,
      userId: payload.sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    })
      .select("_id")
      .lean(),

    User.findOne({
      _id: payload.sub,
      isActive: true,
    }),
  ]);

  if (!session || !user) {
    throw new ApiError(
      401,
      "Your session is no longer active.",
      [],
      "INVALID_SESSION",
    );
  }

  const expectedAccount = req.get("X-Expected-Account");

  if (expectedAccount && expectedAccount !== String(user._id)) {
    throw new ApiError(
      409,
      "The active account has changed.",
      [],
      "ACCOUNT_CHANGED",
    );
  }

  req.user = user;

  req.sessionId = session._id;

  next();
}

export default authenticate;
