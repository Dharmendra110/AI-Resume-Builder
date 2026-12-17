import { z } from "zod";

import {
  DATABASE_LIMITS as LIMITS,
  SCHEMA_VERSION,
} from "../constants/database.js";

import {
  RESUME_TYPES,
  TEMPLATE_IDS,
  RESUME_SECTION_IDS,
  FONT_FAMILIES,
  CUSTOMIZATION_LIMITS,
} from "../constants/resume.js";

import {
  isValidMonth,
  isValidHttpUrl,
  isValidDomainUrl,
  isValidOptionalEmail,
  isValidOptionalPhone,
  isValidHexColor,
} from "./schemaValidators.js";

const uuid = z.string().uuid();

const revision = z
  .number()
  .int()
  .nonnegative();

const text = (
  max = LIMITS.shortText
) =>
  z.string()
    .trim()
    .max(max);

const description =
  text(LIMITS.description);

const month = z
  .string()
  .refine(isValidMonth);

const url = domain =>
  text(LIMITS.url).refine(
    value =>
      domain
        ? isValidDomainUrl(value, domain)
        : isValidHttpUrl(value),
    "Invalid URL."
  );

const stringArray = max =>
  z.array(
    z.string().trim().min(1).max(100)
  )
  .max(max)
  .refine(values => {
    const normalized =
      values.map(v => v.toLowerCase());

    return new Set(normalized).size ===
      values.length;
  }, "Duplicate values are not allowed.");

const itemArray = (schema, max) =>
  z.array(schema)
    .max(max)
    .refine(items => {
      const ids = items
        .map(item => item.id)
        .filter(Boolean);

      return new Set(ids).size ===
        ids.length;
    }, "Duplicate record IDs.");


// ====================================
// PERSONAL INFORMATION
// ====================================

export const personalInfoInput =
  z.object({
    fullName: text(100),
    jobTitle: text(),

    email:
      text(254)
        .refine(isValidOptionalEmail),

    phone:
      text(30)
        .refine(isValidOptionalPhone),

    location: text(),

    githubUrl: url("github.com"),
    linkedinUrl: url("linkedin.com"),
    portfolioUrl: url(),
  }).partial().strict();


// ====================================
// EDUCATION
// ====================================

export const educationInput =
  z.object({
    id: uuid,
    institution: text(200),
    degree: text(),
    fieldOfStudy: text(),
    location: text(),
    startDate: month,
    endDate: month,
    isCurrent: z.boolean(),
    grade: text(30),
    gradeType: text(30),
    description,
  }).partial().strict();


// ====================================
// EXPERIENCE
// ====================================

export const experienceInput =
  z.object({
    id: uuid,
    company: text(200),
    jobTitle: text(),
    employmentType: text(50),
    location: text(),
    startDate: month,
    endDate: month,
    isCurrent: z.boolean(),
    description,
  }).partial().strict();


// ====================================
// PROJECTS
// ====================================

export const projectInput =
  z.object({
    id: uuid,
    title: text(200),

    technologies:
      stringArray(LIMITS.technologies),

    githubUrl: url("github.com"),
    liveUrl: url(),
    startDate: month,
    endDate: month,
    description,
  }).partial().strict();


// ====================================
// SKILLS
// ====================================

export const skillsInput =
  z.object({
    technical:
      stringArray(LIMITS.skillsPerCategory),

    soft:
      stringArray(LIMITS.skillsPerCategory),

    tools:
      stringArray(LIMITS.skillsPerCategory),
  }).partial().strict();


// ====================================
// CERTIFICATIONS
// ====================================

export const certificationInput =
  z.object({
    id: uuid,
    name: text(200),
    issuer: text(),
    issueDate: month,
    expiryDate: month,
    credentialId: text(),
    credentialUrl: url(),
  }).partial().strict();


// ====================================
// ACHIEVEMENTS
// ====================================

export const achievementInput =
  z.object({
    id: uuid,
    title: text(200),
    issuer: text(),
    date: month,
    description,
  }).partial().strict();


// ====================================
// LANGUAGES
// ====================================

export const languageInput =
  z.object({
    id: uuid,
    name: text(80),
    proficiency: text(80),
  }).partial().strict();


// ====================================
// CUSTOMIZATION
// ====================================

const numericSetting = key => {
  const limits =
    CUSTOMIZATION_LIMITS[key];

  return z.number()
    .min(limits.min)
    .max(limits.max)
    .refine(value => {
      const step =
        (value - limits.min) /
        limits.step;

      return Math.abs(
        step - Math.round(step)
      ) < 0.000001;
    }, `Invalid ${key} increment.`);
};

export const customizationInput =
  z.object({
    fontFamily:
      z.enum(FONT_FAMILIES),

    fontSize:
      numericSetting("fontSize"),

    accentColor:
      z.string().refine(isValidHexColor),

    lineHeight:
      numericSetting("lineHeight"),

    sectionSpacing:
      numericSetting("sectionSpacing"),

    pageMargin:
      numericSetting("pageMargin"),

    pageSize: z.literal("A4"),
  }).partial().strict();


// ====================================
// SECTION ORDER AND VISIBILITY
// ====================================

const sectionOrder = z
  .array(z.enum(RESUME_SECTION_IDS))
  .length(RESUME_SECTION_IDS.length)
  .refine(values =>
    new Set(values).size === values.length &&
    values[0] === "personalInfo"
  );

const hiddenSections = z
  .array(z.enum(RESUME_SECTION_IDS))
  .max(RESUME_SECTION_IDS.length - 1)
  .refine(values =>
    new Set(values).size === values.length &&
    !values.includes("personalInfo")
  );


// ====================================
// EDITABLE RESUME STRUCTURE
// ====================================

const editableResumeSchema =
  z.object({
    title:
      z.string()
        .trim()
        .min(1)
        .max(LIMITS.resumeTitle),

    resumeType:
      z.enum(RESUME_TYPES),

    personalInfo:
      personalInfoInput,

    summary:
      text(LIMITS.summary),

    education:
      itemArray(
        educationInput,
        LIMITS.education
      ),

    experience:
      itemArray(
        experienceInput,
        LIMITS.experience
      ),

    projects:
      itemArray(
        projectInput,
        LIMITS.projects
      ),

    skills:
      skillsInput,

    certifications:
      itemArray(
        certificationInput,
        LIMITS.certifications
      ),

    achievements:
      itemArray(
        achievementInput,
        LIMITS.achievements
      ),

    languages:
      itemArray(
        languageInput,
        LIMITS.languages
      ),

    template:
      z.enum(TEMPLATE_IDS),

    customization:
      customizationInput,

    sectionOrder,

    hiddenSections,

    isFavorite:
      z.boolean(),
  }).partial().strict();


// ====================================
// CREATE
// ====================================

export const createResumeSchema =
  editableResumeSchema.extend({
    id: uuid.optional(),

    schemaVersion:
      z.literal(SCHEMA_VERSION)
        .optional(),
  }).strict();


// ====================================
// UPDATE
// ====================================

export const updateResumeSchema =
  editableResumeSchema.extend({
    revision,
  })
  .strict()
  .refine(
    data =>
      Object.keys(data).some(
        key => key !== "revision"
      ),
    "Provide at least one editable field."
  );


// ====================================
// PARAMS
// ====================================

export const resumeIdSchema =
  z.object({
    id: uuid,
  }).strict();


// ====================================
// LIST QUERY
// ====================================

export const resumeListSchema =
  z.object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .max(10000)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .default(12),

    search:
      z.string()
        .trim()
        .max(100)
        .default(""),

    type:
      z.enum([
        "all",
        ...RESUME_TYPES,
      ]).default("all"),

    favorite:
      z.enum(["all", "true", "false"])
        .default("all"),

    sort:
      z.enum([
        "recent",
        "oldest",
        "title",
      ]).default("recent"),
  }).strict();


// ====================================
// FAVORITE AND DELETE
// ====================================

export const favoriteResumeSchema =
  z.object({
    isFavorite: z.boolean(),
    revision,
  }).strict();

export const deleteResumeSchema =
  z.object({
    revision,
  }).strict();


// ====================================
// DUPLICATE
// ====================================

export const duplicateResumeSchema =
  z.object({
    title: z.string()
      .trim()
      .min(1)
      .max(LIMITS.resumeTitle)
      .optional(),
  }).strict();


// ====================================
// IMPORT
// ====================================

export const importResumesSchema =
  z.object({
    resumes:
      z.array(
        createResumeSchema.extend({
          id: uuid,
        })
      )
      .min(1)
      .max(10),
  }).strict();