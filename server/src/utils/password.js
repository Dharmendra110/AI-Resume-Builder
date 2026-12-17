import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;


export function validatePassword(
  password
) {
  if (
    typeof password !== "string"
  ) {
    return false;
  }

  return (
    password.length >= 8 &&

    Buffer.byteLength(
      password,
      "utf8"
    ) <= 72
  );
}


export async function hashPassword(
  password
) {
  if (!validatePassword(password)) {
    throw new Error(
      "Password must contain at least 8 characters and must not exceed 72 UTF-8 bytes."
    );
  }

  return bcrypt.hash(
    password,
    SALT_ROUNDS
  );
}


export async function comparePassword(
  password,
  passwordHash
) {
  if (
    typeof password !== "string" ||
    typeof passwordHash !== "string" ||

    Buffer.byteLength(
      password,
      "utf8"
    ) > 72
  ) {
    return false;
  }

  return bcrypt.compare(
    password,
    passwordHash
  );
}