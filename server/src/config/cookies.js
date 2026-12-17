import { env } from "./env.js";

import { AUTH_COOKIES } from "../constants/auth.js";

// Common cookie configuration

const baseOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
};

// Access token cookie configuration

const accessOptions = {
  ...baseOptions,
  path: "/",
};

// Refresh token cookie configuration

const refreshOptions = {
  ...baseOptions,
  path: "/api/v1/auth",
};

// Set authentication cookies

export function setAuthCookies(
  res,
  { accessToken, refreshToken, refreshMaxAge },
) {
  if (!Number.isFinite(refreshMaxAge) || refreshMaxAge <= 0) {
    throw new Error("Invalid refresh token lifetime.");
  }

  res.cookie(AUTH_COOKIES.ACCESS, accessToken, {
    ...accessOptions,

    maxAge: Math.min(env.JWT_ACCESS_TTL_SECONDS * 1000, refreshMaxAge),
  });

  res.cookie(AUTH_COOKIES.REFRESH, refreshToken, {
    ...refreshOptions,
    maxAge: refreshMaxAge,
  });
}

// Clear authentication cookies

export function clearAuthCookies(res) {
  res.clearCookie(AUTH_COOKIES.ACCESS, accessOptions);

  res.clearCookie(AUTH_COOKIES.REFRESH, refreshOptions);
}
