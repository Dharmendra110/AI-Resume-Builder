import {
  randomUUID,
} from "node:crypto";

import {
  isValidUUID,
} from "../validators/schemaValidators.js";

import ApiError from "../utils/ApiError.js";


// Explicit allowed resume fields

export const EDITABLE_RESUME_FIELDS = [
  "title",
  "resumeType",
  "personalInfo",
  "summary",
  "education",
  "experience",
  "projects",
  "skills",
  "certifications",
  "achievements",
  "languages",
  "template",
  "customization",
  "sectionOrder",
  "hiddenSections",
  "isFavorite",
];


export function pickResumeFields(
  input
) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    throw new ApiError(
      400,

      "Invalid resume data.",

      [],

      "INVALID_RESUME"
    );
  }

  const fields = {};

  for (
    const key of EDITABLE_RESUME_FIELDS
  ) {
    if (
      Object.hasOwn(input, key) &&
      input[key] !== undefined
    ) {
      fields[key] =
        structuredClone(input[key]);
    }
  }

  return fields;
}


export function mapClientResumeToCreate(
  input,
  authenticatedUserId
) {
  if (!authenticatedUserId) {
    throw new ApiError(
      401,

      "Authentication is required."
    );
  }

  const fields =
    pickResumeFields(input);

  const clientId =
    input.id ?? randomUUID();

  if (!isValidUUID(clientId)) {
    throw new ApiError(
      400,

      "Invalid resume UUID.",

      [],

      "INVALID_RESUME_ID"
    );
  }

  return {
    ...fields,

    clientId,

    userId:
      authenticatedUserId,
  };
}


export function mapResumeUpdate(
  input
) {
  return pickResumeFields(
    input
  );
}


export function toClientResume(
  document
) {
  if (!document) {
    return null;
  }

  // Supports Mongoose documents.

  if (
    typeof document.toJSON ===
    "function"
  ) {
    return document.toJSON();
  }

  // Supports lean query results.

  const result = {
    ...document,

    id:
      document.clientId,

    serverId:
      String(document._id),

    revision:
      document.__v ?? 0,
  };

  delete result._id;

  delete result.__v;

  delete result.userId;

  delete result.clientId;

  return result;
}