import User from "../models/User.js";

import { hashPassword, comparePassword } from "../utils/password.js";

import { createSession } from "./sessionService.js";

import ApiError from "../utils/ApiError.js";

// Perform a bcrypt comparison even when
// the requested account does not exist.

let dummyHashPromise;

function getDummyHash() {
  dummyHashPromise ??= hashPassword("NonAccountTimingPlaceholder_2026!");

  return dummyHashPromise;
}

const emailAlreadyExists = () =>
  new ApiError(
    409,
    "Unable to register with this email.",
    [],
    "EMAIL_ALREADY_EXISTS",
  );

export async function registerService({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.exists({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw emailAlreadyExists();
  }

  let user;

  try {
    user = await User.create({
      name,
      email: normalizedEmail,

      password: await hashPassword(password),

      role: "user",

      lastLoginAt: new Date(),
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      throw emailAlreadyExists();
    }

    throw error;
  }

  const tokens = await createSession(user._id);

  return { user, tokens };
}

export async function loginService({ email, password }) {
  const user = await User.findOne({ email }).select("+password");

  const passwordHash = user?.password || (await getDummyHash());

  const valid = await comparePassword(password, passwordHash);

  if (!user || !user.isActive || !valid) {
    throw new ApiError(
      401,
      "Invalid email or password.",
      [],
      "INVALID_CREDENTIALS",
    );
  }

  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        lastLoginAt: new Date(),
      },
    },
  );

  user.lastLoginAt = new Date();

  const tokens = await createSession(user._id);

  return { user, tokens };
}

export async function updateProfileService(userId, updates) {
  const user = await User.findOne({
    _id: userId,
    isActive: true,
  });

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (updates.name !== undefined) {
    user.name = updates.name;
  }

  if (updates.avatarUrl !== undefined) {
    user.avatarUrl = updates.avatarUrl;
  }

  await user.save();

  return user;
}
