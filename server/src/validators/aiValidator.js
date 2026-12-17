import { z } from "zod";
import { AI_PROVIDER_PREFERENCES } from "../constants/ai.js";

const resumeType = z.enum(["fresher", "experienced"]);

const template = z.enum([
  "template1",
  "template2",
  "classic",
  "modern",
  "minimal",
  "developer",
  "fresher",
  "executive",
]);

const aiRequestOptions = {
  resumeId: z.string().uuid().optional(),

  provider: z.enum(AI_PROVIDER_PREFERENCES).default("auto"),
};

const text = z.string().max(6000);

const optionalText = text.optional();

const resumeItem = z
  .object({
    id: optionalText,

    school: optionalText,
    institution: optionalText,
    degree: optionalText,
    fieldOfStudy: optionalText,
    percentage: optionalText,
    grade: optionalText,
    gradeType: optionalText,

    company: optionalText,
    designation: optionalText,
    jobTitle: optionalText,
    employmentType: optionalText,

    title: optionalText,
    name: optionalText,
    issuer: optionalText,

    location: optionalText,

    startDate: text.nullable().optional(),
    endDate: text.nullable().optional(),

    issueDate: text.nullable().optional(),
    expiryDate: text.nullable().optional(),

    date: text.nullable().optional(),

    isCurrent: z.boolean().optional(),

    isCurrentCompany: z.boolean().optional(),

    desc: optionalText,
    description: optionalText,

    githubURL: optionalText,
    githubUrl: optionalText,
    deployLink: optionalText,
    liveUrl: optionalText,

    credentialId: optionalText,
    credentialUrl: optionalText,

    proficiency: optionalText,

    technologies: z.union([text, z.array(text).max(50)]).optional(),

    bulletPoints: z.array(text).max(30).optional(),
  })
  .passthrough();

const experienceSchema = z.union([z.array(resumeItem).max(20), resumeItem]);

const personalInfoSchema = z
  .object({
    fullName: optionalText,
    jobTitle: optionalText,

    email: optionalText,
    phone: optionalText,

    location: optionalText,

    github: optionalText,
    githubURL: optionalText,
    githubUrl: optionalText,

    linkedin: optionalText,
    linkedinURL: optionalText,
    linkedinUrl: optionalText,

    portfolioUrl: optionalText,

    summary: optionalText,
  })
  .passthrough();

const skillsSchema = z
  .object({
    technical: z.array(text).max(100).default([]),

    soft: z.array(text).max(100).default([]),

    tools: z.array(text).max(100).default([]),
  })
  .passthrough();

export const analyzeResumeSchema = z
  .object({
    ...aiRequestOptions,
    personalInfo: personalInfoSchema.default({}),

    education: z.array(resumeItem).max(20).default([]),

    experience: experienceSchema.default([]),

    projects: z.array(resumeItem).max(30).default([]),

    skills: skillsSchema.default({
      technical: [],
      soft: [],
      tools: [],
    }),

    certifications: z.array(resumeItem).max(30).default([]),

    achievements: z.array(resumeItem).max(30).optional(),

    languages: z.array(resumeItem).max(20).optional(),

    summary: optionalText,

    template: template.default("classic"),

    type: resumeType.optional(),

    resumeType: resumeType.optional(),
  })
  .passthrough();

export const improveTextSchema = z
  .object({
    section: z.enum([
      "summary",
      "education",
      "experience",
      "projects",
      "achievements",
    ]),

    text: z.string().trim().min(10).max(6000),

    resumeType: resumeType.default("fresher"),

    ...aiRequestOptions,
  })
  .strict();
