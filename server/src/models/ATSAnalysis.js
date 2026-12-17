import mongoose from "mongoose";

const { Schema, model } = mongoose;

const checkSchema = new Schema(
  {
    id: String,
    label: String,
    passed: Boolean,
  },
  { _id: false },
);

const matchSchema = new Schema(
  {
    matched: {
      type: [String],
      default: [],
    },

    missing: {
      type: [String],
      default: [],
    },

    total: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false },
);

const categorySchema = new Schema(
  {
    id: {
      type: String,

      enum: [
        "completeness",
        "keywords",
        "skills",
        "experience",
        "formatting",
        "content",
      ],

      required: true,
    },

    label: String,

    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    weight: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },

    applicable: Boolean,

    checks: {
      type: [checkSchema],
      default: undefined,
    },

    matched: {
      type: [String],
      default: undefined,
    },

    missing: {
      type: [String],
      default: undefined,
    },

    total: Number,

    required: matchSchema,

    preferred: matchSchema,

    requiredScore: Number,

    preferredScore: Number,

    workEvidence: {
      type: [String],
      default: undefined,
    },

    projectEvidence: {
      type: [String],
      default: undefined,
    },

    statistics: {
      totalBullets: Number,
      actionBullets: Number,
      suitableLengthBullets: Number,
      duplicateBullets: Number,
    },

    inspectionType: String,

    note: String,
  },
  { _id: false },
);

const recommendationSchema = new Schema(
  {
    id: String,

    category: String,

    priority: {
      type: String,
      enum: ["high", "medium", "low"],
    },

    message: {
      type: String,
      maxlength: 1500,
    },
  },
  { _id: false },
);

const atsAnalysisSchema = new Schema(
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
      required: true,
      immutable: true,
    },

    resumeClientId: {
      type: String,
      required: true,
      immutable: true,
    },

    resumeRevision: {
      type: Number,
      required: true,
      min: 0,
    },

    engineVersion: {
      type: String,
      required: true,
    },

    comparisonKey: {
      type: String,
      required: true,
      minlength: 64,
      maxlength: 64,
    },

    targetRole: {
      type: String,
      maxlength: 150,
      default: "",
    },

    mode: {
      type: String,
      enum: ["general", "job_specific"],
      required: true,
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },

    level: {
      type: String,

      enum: ["excellent", "good", "fair", "needs_improvement"],

      required: true,
    },

    categories: {
      type: [categorySchema],
      required: true,
    },

    requirements: {
      requiredSkills: [String],
      preferredSkills: [String],
      unspecifiedSkills: [String],
      keywords: [String],
      source: String,
    },

    recommendations: {
      type: [recommendationSchema],
      default: [],
    },

    aiRecommendations: {
      type: [
        {
          _id: false,

          category: String,

          message: {
            type: String,
            maxlength: 800,
          },
        },
      ],

      default: [],
    },

    aiProvider: {
      type: String,
      default: "",
    },

    aiModel: {
      type: String,
      default: "",
    },

    disclaimer: String,
  },

  {
    timestamps: true,

    strict: "throw",

    toJSON: {
      virtuals: true,

      transform(doc, ret) {
        delete ret._id;
        delete ret.__v;
        delete ret.userId;
        delete ret.resumeId;

        return ret;
      },
    },
  },
);

atsAnalysisSchema.index({
  userId: 1,
  resumeClientId: 1,
  createdAt: -1,
  _id: -1,
});

atsAnalysisSchema.index({
  userId: 1,
  resumeClientId: 1,
  comparisonKey: 1,
  createdAt: -1,
  _id: -1,
});

atsAnalysisSchema.index({
  userId: 1,
  resumeId: 1,
  createdAt: -1,
  _id: -1,
});

const ATSAnalysis =
  mongoose.models.ATSAnalysis || model("ATSAnalysis", atsAnalysisSchema);

export default ATSAnalysis;
