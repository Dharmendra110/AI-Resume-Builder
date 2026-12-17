import { z } from "zod";

import {
  isValidHttpUrl,
} from "./schemaValidators.js";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .email();

const passwordSchema = z
  .string()
  .min(8)
  .refine(
    value =>
      Buffer.byteLength(
        value,
        "utf8"
      ) <= 72,
    "Password must not exceed 72 UTF-8 bytes."
  );

export const registerSchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(100),

    email: emailSchema,

    password: passwordSchema,
  }).strict();

export const loginSchema =
  z.object({
    email: emailSchema,

    password: z
      .string()
      .min(1)
      .refine(
        value =>
          Buffer.byteLength(
            value,
            "utf8"
          ) <= 72
      ),
  }).strict();

export const updateProfileSchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),

    avatarUrl: z
      .string()
      .trim()
      .max(2048)
      .refine(isValidHttpUrl)
      .optional(),
  })
  .strict()
  .refine(
    data =>
      Object.keys(data).length > 0,
    "Provide at least one profile field."
  );