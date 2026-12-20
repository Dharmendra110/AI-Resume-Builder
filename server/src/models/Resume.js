import mongoose from "mongoose";

import { SCHEMA_VERSION, DATABASE_LIMITS } from "../constants/database.js";

import {
  RESUME_TYPES,
  TEMPLATE_IDS,
  RESUME_SECTION_IDS,
  getDefaultSectionOrder,
  getTemplateCustomization,
} from "../constants/resume.js";

import {
  clientIdField,
  documentArrayField,
  textField,
} from "../utils/schemaUtils.js";

import { hasUniqueValues } from "../validators/schemaValidators.js";

// Embedded schemas

import personalInfoSchema from "./schemas/personalInfoSchema.js";

import educationSchema from "./schemas/educationSchema.js";

import experienceSchema from "./schemas/experienceSchema.js";

import projectSchema from "./schemas/projectSchema.js";

import skillsSchema from "./schemas/skillsSchema.js";

import certificationSchema from "./schemas/certificationSchema.js";

import achievementSchema from "./schemas/achievementSchema.js";

import languageSchema from "./schemas/languageSchema.js";

import customizationSchema from "./schemas/customizationSchema.js";

const { Schema, model } = mongoose;

const resumeSchema = new Schema(
  {
    // =================================
    // OWNERSHIP AND IDENTIFICATION
    // =================================

    userId: {
      type: Schema.Types.ObjectId,

      ref: "User",

      required: true,

      immutable: true,
    },

    clientId: {
      ...clientIdField(),

      immutable: true,
    },

    schemaVersion: {
      type: Number,

      enum: [SCHEMA_VERSION],

      default: SCHEMA_VERSION,

      required: true,
    },

    // =================================
    // RESUME INFORMATION
    // =================================

    title: {
      type: String,

      required: true,

      trim: true,

      minlength: 1,

      maxlength: DATABASE_LIMITS.resumeTitle,

      default: "Untitled Resume",
    },

    resumeType: {
      type: String,

      enum: RESUME_TYPES,

      required: true,

      default: "fresher",
    },

    // =================================
    // 1. PERSONAL INFORMATION
    // =================================

    personalInfo: {
      type: personalInfoSchema,

      required: true,

      default: () => ({}),
    },

    // =================================
    // 2. PROFESSIONAL SUMMARY
    // =================================

    summary: textField({
      maxLength: DATABASE_LIMITS.summary,
    }),

    // =================================
    // 3. EDUCATION
    // =================================

    education: documentArrayField(
      educationSchema,

      DATABASE_LIMITS.education,
    ),

    // =================================
    // 4. EXPERIENCE
    // =================================

    experience: documentArrayField(
      experienceSchema,

      DATABASE_LIMITS.experience,
    ),

    // =================================
    // 5. PROJECTS
    // =================================

    projects: documentArrayField(
      projectSchema,

      DATABASE_LIMITS.projects,
    ),

    // =================================
    // 6. SKILLS
    // =================================

    skills: {
      type: skillsSchema,

      required: true,

      default: () => ({}),
    },

    // =================================
    // 7. CERTIFICATIONS
    // =================================

    certifications: documentArrayField(
      certificationSchema,

      DATABASE_LIMITS.certifications,
    ),

    // =================================
    // 8. ACHIEVEMENTS
    // =================================

    achievements: documentArrayField(
      achievementSchema,

      DATABASE_LIMITS.achievements,
    ),

    // =================================
    // 9. LANGUAGES
    // =================================

    languages: documentArrayField(
      languageSchema,

      DATABASE_LIMITS.languages,
    ),

    // =================================
    // TEMPLATE
    // =================================

    template: {
      type: String,

      enum: TEMPLATE_IDS,

      required: true,

      default: "classic",
    },

    // =================================
    // CUSTOMIZATION
    // =================================

    customization: {
      type: customizationSchema,

      required: true,

      default: function () {
        return getTemplateCustomization(this.template);
      },
    },

    // =================================
    // SECTION ORDER
    // =================================

    sectionOrder: {
      type: [
        {
          type: String,

          enum: RESUME_SECTION_IDS,
        },
      ],

      default: function () {
        return getDefaultSectionOrder(this.resumeType);
      },

      validate: [
        {
          validator: (sections) =>
            sections.length === RESUME_SECTION_IDS.length,

          message: "Section order must contain all resume sections.",
        },

        {
          validator: hasUniqueValues,

          message: "Duplicate sections are not allowed.",
        },

        {
          validator: (sections) => sections[0] === "personalInfo",

          message: "Personal information must be the first section.",
        },
      ],
    },

    // =================================
    // SECTION VISIBILITY
    // =================================

    hiddenSections: {
      type: [
        {
          type: String,

          enum: RESUME_SECTION_IDS,
        },
      ],

      default: () => [],

      validate: [
        {
          validator: hasUniqueValues,

          message: "Duplicate hidden sections are not allowed.",
        },

        {
          validator: (sections) => !sections.includes("personalInfo"),

          message: "Personal information cannot be hidden.",
        },
      ],
    },

    // =================================
    // DASHBOARD METADATA
    // =================================

    isFavorite: {
      type: Boolean,

      default: false,
    },

    lastExportedAt: {
      type: Date,

      default: null,
    },
  },

  {
    timestamps: true,

    strict: "throw",

    minimize: false,

    id: false,

    optimisticConcurrency: true,

    toJSON: {
      virtuals: true,

      transform(doc, ret) {
        ret.id = ret.clientId;

        ret.serverId = String(ret._id);

        ret.revision = ret.__v ?? 0;

        delete ret._id;

        delete ret.__v;

        delete ret.clientId;

        delete ret.userId;

        return ret;
      },
    },
  },
);

// =====================================
// DATABASE INDEXES
// =====================================

// List user's most recently edited resumes

resumeSchema.index(
  {
    userId: 1,

    updatedAt: -1,
  },

  {
    name: "user_recent_resumes",
  },
);

// Prevent duplicate LocalStorage imports

resumeSchema.index(
  {
    userId: 1,

    clientId: 1,
  },

  {
    unique: true,

    name: "unique_user_client_resume",
  },
);

// Filter favorite resumes efficiently

resumeSchema.index(
  {
    userId: 1,

    isFavorite: 1,

    updatedAt: -1,
  },

  {
    name: "user_favorite_resumes",
  },
);

// Phase 12: match the stable dashboard sort, including its tie-breaker.
// Keep existing indexes until production query plans confirm redundancy.
resumeSchema.index(
  { userId: 1, updatedAt: -1, _id: -1 },
  { name: "user_recent_stable_v2" },
);
resumeSchema.index(
  { userId: 1, isFavorite: 1, updatedAt: -1, _id: -1 },
  { name: "user_favorite_stable_v2" },
);
resumeSchema.index(
  { userId: 1, resumeType: 1, updatedAt: -1, _id: -1 },
  { name: "user_type_stable_v2" },
);
resumeSchema.index(
  { userId: 1, title: 1, _id: 1 },
  { name: "user_title_stable_v2" },
);

// =====================================
// VIRTUAL PROPERTIES
// =====================================

resumeSchema.virtual("totalSkills").get(function () {
  const skills = [
    ...(this.skills?.technical ?? []),

    ...(this.skills?.soft ?? []),

    ...(this.skills?.tools ?? []),
  ];

  return new Set(skills.map((skill) => skill.toLowerCase())).size;
});

resumeSchema.virtual("totalProjects").get(function () {
  return this.projects.filter((project) =>
    Boolean(
      project.title || project.description || project.technologies?.length,
    ),
  ).length;
});

resumeSchema.virtual("visibleSections").get(function () {
  return this.sectionOrder.filter(
    (section) => !this.hiddenSections.includes(section),
  );
});

// =====================================
// QUERY HELPERS
// =====================================

resumeSchema.query.byOwner = function (userId) {
  return this.where({
    userId,
  });
};

const Resume = mongoose.models.Resume || model("Resume", resumeSchema);

export default Resume;
