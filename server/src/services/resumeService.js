import { randomUUID } from "node:crypto";

import Resume from "../models/Resume.js";
import AIHistory from "../models/AIHistory.js";
import ATSAnalysis from "../models/ATSAnalysis.js";
import {
  mapClientResumeToCreate,
  mapResumeUpdate,
  pickResumeFields,
  toClientResume,
} from "../mappers/resumeMapper.js";
import { DATABASE_LIMITS } from "../constants/database.js";
import ApiError from "../utils/ApiError.js";

const notFound = () =>
  new ApiError(404, "Resume not found.", [], "RESUME_NOT_FOUND");

const conflict = () =>
  new ApiError(
    409,
    "The resume was changed elsewhere. Reload before saving.",
    [],
    "VERSION_CONFLICT",
  );

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function findOwnedResume(userId, clientId) {
  const resume = await Resume.findOne({
    userId,
    clientId,
  });

  if (!resume) {
    throw notFound();
  }

  return resume;
}

function checkRevision(resume, revision) {
  if (resume.__v !== revision) {
    throw conflict();
  }
}

// =====================================
// CREATE RESUME
// =====================================

export async function createResumeService(userId, input) {
  const resume = await Resume.create(mapClientResumeToCreate(input, userId));

  return toClientResume(resume);
}

// =====================================
// GET ALL RESUMES
// =====================================

export async function listResumesService(userId, query) {
  const { page, limit, search, type, favorite, sort } = query;

  const filter = { userId };

  if (type !== "all") {
    filter.resumeType = type;
  }

  if (favorite !== "all") {
    filter.isFavorite = favorite === "true";
  }

  if (search) {
    const pattern = escapeRegex(search);

    filter.$or = [
      {
        title: {
          $regex: pattern,
          $options: "i",
        },
      },
      {
        "personalInfo.fullName": {
          $regex: pattern,
          $options: "i",
        },
      },
      {
        "personalInfo.jobTitle": {
          $regex: pattern,
          $options: "i",
        },
      },
    ];
  }

  const sortOptions = {
    recent: {
      updatedAt: -1,
      _id: -1,
    },

    oldest: {
      updatedAt: 1,
      _id: 1,
    },

    title: {
      title: 1,
      _id: 1,
    },
  };

  const [documents, total] = await Promise.all([
    Resume.find(filter)
      .sort(sortOptions[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Resume.countDocuments(filter),
  ]);

  return {
    resumes: documents.map(toClientResume),

    meta: {
      page,
      limit,
      total,

      totalPages: Math.ceil(total / limit),

      hasNextPage: page * limit < total,

      hasPreviousPage: page > 1,
    },
  };
}

// =====================================
// GET SINGLE RESUME
// =====================================

export async function getResumeService(userId, clientId) {
  const resume = await findOwnedResume(userId, clientId);

  return toClientResume(resume);
}

// =====================================
// UPDATE RESUME
// =====================================

const MERGE_OBJECT_FIELDS = new Set([
  "personalInfo",
  "skills",
  "customization",
]);

export async function updateResumeService(userId, clientId, input) {
  const resume = await findOwnedResume(userId, clientId);

  checkRevision(resume, input.revision);

  const updates = mapResumeUpdate(input);

  for (const [field, value] of Object.entries(updates)) {
    if (MERGE_OBJECT_FIELDS.has(field)) {
      const current = resume[field]?.toObject() ?? {};

      resume.set(field, {
        ...current,
        ...value,
      });
    } else {
      resume.set(field, value);
    }
  }

  try {
    await resume.save();
  } catch (error) {
    if (
      error.name === "VersionError" ||
      error.name === "DocumentNotFoundError"
    ) {
      throw conflict();
    }

    throw error;
  }

  return toClientResume(resume);
}

// =====================================
// DELETE RESUME
// =====================================

export async function deleteResumeService(userId, clientId, revision) {
  const resume = await Resume.findOne({ userId, clientId })
    .select("_id __v")
    .lean();
  if (!resume) throw notFound();
  checkRevision(resume, revision);

  const deleted = await Resume.deleteOne({
    _id: resume._id,
    userId,
    __v: revision,
  });

  if (deleted.deletedCount !== 1) {
    throw conflict();
  }

  // AIHistory contains operational
  // metadata, not full resume text.
  // Remove related records.

  await Promise.all([
    AIHistory.deleteMany({
      userId,
      resumeId: resume._id,
    }),

    ATSAnalysis.deleteMany({
      userId,
      resumeId: resume._id,
    }),
  ]);

  return null;
}

// =====================================
// DUPLICATE RESUME
// =====================================

export async function duplicateResumeService(userId, clientId, input) {
  const source = await findOwnedResume(userId, clientId);

  const fields = pickResumeFields(source.toJSON());

  const suffix = " (Copy)";

  const title =
    input.title ??
    source.title.slice(0, DATABASE_LIMITS.resumeTitle - suffix.length) + suffix;

  const duplicated = await Resume.create({
    ...fields,

    userId,

    clientId: randomUUID(),

    title,

    isFavorite: false,

    lastExportedAt: null,
  });

  return toClientResume(duplicated);
}

// =====================================
// UPDATE FAVORITE
// =====================================

export async function favoriteResumeService(userId, clientId, input) {
  // A single CAS operation for this scalar; full editor updates still use save().
  const updated = await Resume.findOneAndUpdate(
    {
      userId,
      clientId,
      __v: input.revision,
      isFavorite: { $ne: input.isFavorite },
    },
    { $set: { isFavorite: input.isFavorite }, $inc: { __v: 1 } },
    { returnDocument: "after", runValidators: true },
  );
  if (updated) return toClientResume(updated);

  // Preserve 404 vs 409 and no-op behavior (no revision increment).
  const current = await findOwnedResume(userId, clientId);
  checkRevision(current, input.revision);
  if (current.isFavorite !== input.isFavorite) throw conflict();
  return toClientResume(current);
}

// =====================================
// IMPORT LOCAL RESUMES
// =====================================

export async function importResumesService(userId, resumes) {
  const results = [];
  const existingIds = new Set(
    (
      await Resume.find({
        userId,
        clientId: { $in: resumes.map((item) => item.id) },
      })
        .select("clientId -_id")
        .lean()
    ).map((item) => item.clientId),
  );

  for (const input of resumes) {
    try {
      if (existingIds.has(input.id)) {
        results.push({
          id: input.id,
          status: "skipped",
          reason: "ALREADY_EXISTS",
        });

        continue;
      }

      const resume = await createResumeService(userId, input);
      existingIds.add(input.id);

      results.push({
        id: input.id,
        status: "imported",
        resume,
      });
    } catch (error) {
      if (error.code === 11000) {
        results.push({
          id: input.id,
          status: "skipped",
          reason: "ALREADY_EXISTS",
        });
      } else if (
        ["ValidationError", "StrictModeError", "CastError"].includes(error.name)
      ) {
        results.push({
          id: input.id,
          status: "failed",
          reason: "INVALID_RESUME",
        });
      } else {
        // Unexpected infrastructure error:
        // do not misreport it as invalid input.

        throw error;
      }
    }
  }

  return {
    results,

    imported: results.filter((r) => r.status === "imported").length,

    skipped: results.filter((r) => r.status === "skipped").length,

    failed: results.filter((r) => r.status === "failed").length,
  };
}
