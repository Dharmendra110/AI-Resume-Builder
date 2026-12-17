import {
  registerService,
  loginService,
  updateProfileService,
} from "../services/authService.js";

import {
  rotateSession,
  revokeSession,
} from "../services/sessionService.js";

import {
  setAuthCookies,
  clearAuthCookies,
} from "../config/cookies.js";

import {
  AUTH_COOKIES,
} from "../constants/auth.js";

import ApiResponse from "../utils/ApiResponse.js";

export async function register(req, res) {
  const { user, tokens } =
    await registerService(
      req.validated.body
    );

  setAuthCookies(res, tokens);

  return res.status(201).json(
    new ApiResponse(
      201,
      { user: user.toJSON() },
      "Account created successfully."
    )
  );
}

export async function login(req, res) {
  const { user, tokens } =
    await loginService(
      req.validated.body
    );

  setAuthCookies(res, tokens);

  return res.status(200).json(
    new ApiResponse(
      200,
      { user: user.toJSON() },
      "Login successful."
    )
  );
}

export async function refresh(req, res) {
  const { user, tokens } =
    await rotateSession(
      req.cookies?.[AUTH_COOKIES.REFRESH]
    );

  setAuthCookies(res, tokens);

  return res.status(200).json(
    new ApiResponse(
      200,
      { user: user.toJSON() },
      "Session refreshed."
    )
  );
}

export async function logout(req, res) {
  await revokeSession({
    refreshToken:
      req.cookies?.[AUTH_COOKIES.REFRESH],

    accessToken:
      req.cookies?.[AUTH_COOKIES.ACCESS],
  });

  clearAuthCookies(res);

  return res.status(200).json(
    new ApiResponse(
      200,
      null,
      "Logged out successfully."
    )
  );
}

export function getMe(req, res) {
  return res.status(200).json(
    new ApiResponse(
      200,
      { user: req.user.toJSON() },
      "User fetched successfully."
    )
  );
}

export async function updateProfile(
  req,
  res
) {
  const user =
    await updateProfileService(
      req.user._id,
      req.validated.body
    );

  return res.status(200).json(
    new ApiResponse(
      200,
      { user: user.toJSON() },
      "Profile updated successfully."
    )
  );
}