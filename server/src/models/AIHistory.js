import mongoose from "mongoose";

import {
  AI_PROVIDERS,
  AI_TASKS,
  AI_REQUEST_STATUS,
  AI_HISTORY_RETENTION_DAYS,
} from "../constants/ai.js";

import { RESUME_SECTION_IDS } from "../constants/resume.js";

import { embeddedSchemaOptions } from "../utils/schemaUtils.js";

const { Schema, model } = mongoose;

const tokenField = {
  type: Number,

  default: null,

  min: 0,

  max: Number.MAX_SAFE_INTEGER,

  validate: {
    validator: (value) => value === null || Number.isSafeInteger(value),

    message: "Token usage must be a non-negative integer.",
  },
};

const usageSchema = new Schema(
  {
    inputTokens: {
      ...tokenField,
    },

    outputTokens: {
      ...tokenField,
    },

    totalTokens: {
      ...tokenField,
    },
  },

  embeddedSchemaOptions,
);

const aiHistorySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,

      ref: "User",

      required: true,

      immutable: true,
    },

    resumeId: {
      type: Schema.Types.ObjectId,

      ref: "Resume",

      default: null,

      immutable: true,
    },

    requestId: {
      type: String,

      required: true,

      trim: true,

      maxlength: 100,
    },

    task: {
      type: String,

      enum: AI_TASKS,

      required: true,
    },

    section: {
      type: String,

      enum: ["", ...RESUME_SECTION_IDS],

      default: "",
    },

    provider: {
      type: String,

      enum: ["", ...AI_PROVIDERS],

      default: "",
    },

    model: {
      type: String,

      trim: true,

      maxlength: 200,

      default: "",
    },

    // Prompt version tracking
    promptVersion: {
      type: String,
      trim: true,
      maxlength: 30,
      default: "legacy",
    },

    status: {
      type: String,

      enum: AI_REQUEST_STATUS,

      default: "pending",

      required: true,
    },

    durationMs: {
      type: Number,

      min: 0,

      default: null,
    },

    // New field
    attempts: {
      type: Number,
      min: 0,
      default: 0,
    },

    // New field
    fallbackUsed: {
      type: Boolean,
      default: false,
    },

    usage: {
      type: usageSchema,

      default: () => ({}),
    },

    errorCode: {
      type: String,

      trim: true,

      maxlength: 100,

      default: "",
    },

    expiresAt: {
      type: Date,

      required: true,

      default: () =>
        new Date(Date.now() + AI_HISTORY_RETENTION_DAYS * 24 * 60 * 60 * 1000),
    },
  },

  {
    timestamps: true,

    strict: "throw",

    optimisticConcurrency: true,

    toJSON: {
      transform(doc, ret) {
        ret.id = String(ret._id);

        delete ret._id;

        delete ret.__v;

        return ret;
      },
    },
  },
);

// =====================================
// CROSS-FIELD VALIDATION
// =====================================

aiHistorySchema.pre(
  "validate",

  function () {
    if (this.status === "success") {
      if (!this.provider) {
        this.invalidate(
          "provider",

          "Successful requests require an AI provider.",
        );
      }

      if (!this.model) {
        this.invalidate(
          "model",

          "Successful requests require a model.",
        );
      }

      if (this.errorCode) {
        this.invalidate(
          "errorCode",

          "Successful requests cannot have an error code.",
        );
      }
    }

    if (this.status === "failed" && !this.errorCode) {
      this.invalidate(
        "errorCode",

        "Failed requests require an error code.",
      );
    }
  },
);

// =====================================
// INDEXES
// =====================================

aiHistorySchema.index(
  {
    requestId: 1,
  },

  {
    unique: true,

    name: "unique_ai_request",
  },
);

aiHistorySchema.index(
  {
    userId: 1,

    createdAt: -1,
  },

  {
    name: "user_ai_activity",
  },
);

aiHistorySchema.index(
  {
    resumeId: 1,

    createdAt: -1,
  },

  {
    name: "resume_ai_activity",
  },
);

// Automatically expire old activity logs

aiHistorySchema.index(
  {
    expiresAt: 1,
  },

  {
    expireAfterSeconds: 0,

    name: "expire_ai_history",
  },
);

const AIHistory =
  mongoose.models.AIHistory || model("AIHistory", aiHistorySchema);

export default AIHistory;
