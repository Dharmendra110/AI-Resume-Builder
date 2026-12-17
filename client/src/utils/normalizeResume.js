import {
  createId,
  createDefaultResume,
  createEducation,
  createExperience,
  createProject,
  createCertification,
  createLanguage,
  createAchievement,
  SCHEMA_VERSION,
} from "../constants/defaultResume.js";

import {
  sanitizeCustomization,
  sanitizeSectionOrder,
  sanitizeHiddenSections,
} from "./customizationUtils.js";

import { RESUME_TYPES } from "../constants/resumeSections.js";

import { normalizeTemplateId } from "../constants/templates.js";

import {
  isObject,
  toText,
  toArray,
  normalizeStringArray,
  normalizeDescription,
  normalizeMonth,
  normalizeUrl,
} from "./resumeUtils.js";

// Preserve existing ID or generate new ID
const normalizeId = (id) => {
  return toText(id).trim() || createId();
};

// Normalize boolean values
const normalizeBoolean = (value) => {
  return value === true || value === "true";
};

// Support legacy object and array formats
const normalizeItems = (value, mapper) => {
  const items = Array.isArray(value)
    ? value
    : isObject(value) && Object.keys(value).length > 0
      ? [value]
      : [];

  const seenIds = new Set();

  return items.filter(isObject).map((item) => {
    const result = mapper(item);

    if (seenIds.has(result.id)) {
      result.id = createId();
    }

    seenIds.add(result.id);

    return result;
  });
};

// Personal Information
const normalizePersonalInfo = (value) => {
  const info = isObject(value) ? value : {};

  return {
    fullName: toText(info.fullName ?? info.name),

    jobTitle: toText(info.jobTitle ?? info.designation),

    email: toText(info.email),

    phone: toText(info.phone),

    location: toText(info.location),

    githubUrl: normalizeUrl(info.githubUrl ?? info.githubURL ?? info.github),

    linkedinUrl: normalizeUrl(
      info.linkedinUrl ?? info.linkedinURL ?? info.linkedin,
    ),

    portfolioUrl: normalizeUrl(
      info.portfolioUrl ?? info.portfolioURL ?? info.website,
    ),
  };
};

// Education
const normalizeEducation = (value) => {
  return normalizeItems(value, (item) => {
    const grade = toText(
      item.grade ?? (toText(item.cgpa).trim() || item.percentage),
    );

    let gradeType = toText(item.gradeType);

    if (!gradeType) {
      if (toText(item.cgpa).trim()) {
        gradeType = "cgpa";
      } else if (grade.includes("%")) {
        gradeType = "percentage";
      }
    }

    const isCurrent = normalizeBoolean(item.isCurrent);

    return {
      ...createEducation(),

      id: normalizeId(item.id),

      institution: toText(item.institution ?? item.school),

      degree: toText(item.degree),

      fieldOfStudy: toText(item.fieldOfStudy),

      location: toText(item.location),

      startDate: normalizeMonth(item.startDate),

      endDate: isCurrent ? "" : normalizeMonth(item.endDate),

      isCurrent,

      grade,

      gradeType,

      description: normalizeDescription(item.description ?? item.desc),
    };
  });
};

// Experience
const normalizeExperience = (value) => {
  return normalizeItems(value, (item) => {
    const isCurrent = normalizeBoolean(item.isCurrent ?? item.isCurrentCompany);

    return {
      ...createExperience(),

      id: normalizeId(item.id),

      company: toText(item.company),

      jobTitle: toText(item.jobTitle ?? item.designation),

      employmentType: toText(item.employmentType),

      location: toText(item.location),

      startDate: normalizeMonth(item.startDate),

      endDate: isCurrent ? "" : normalizeMonth(item.endDate),

      isCurrent,

      description: normalizeDescription(
        item.description ?? item.desc ?? item.bulletPoints,
      ),
    };
  });
};

// Projects
const normalizeProjects = (value) => {
  return normalizeItems(value, (item) => ({
    ...createProject(),

    id: normalizeId(item.id),

    title: toText(item.title ?? item.name),

    technologies: normalizeStringArray(item.technologies ?? item.techStack),

    githubUrl: normalizeUrl(item.githubUrl ?? item.githubURL),

    liveUrl: normalizeUrl(item.liveUrl ?? item.deployLink),

    startDate: normalizeMonth(item.startDate),

    endDate: normalizeMonth(item.endDate),

    description: normalizeDescription(
      item.description ?? item.desc ?? item.bulletPoints,
    ),
  }));
};

// Skills
const normalizeSkills = (value) => {
  if (Array.isArray(value) || typeof value === "string") {
    return {
      technical: normalizeStringArray(value),
      soft: [],
      tools: [],
    };
  }

  const skills = isObject(value) ? value : {};

  return {
    technical: normalizeStringArray(skills.technical),

    soft: normalizeStringArray(skills.soft),

    tools: normalizeStringArray(skills.tools),
  };
};

// Certifications
const normalizeCertifications = (value) => {
  const items = typeof value === "string" ? [value] : toArray(value);

  const records = items.map((item) =>
    typeof item === "string" ? { name: item } : item,
  );

  return normalizeItems(records, (item) => ({
    ...createCertification(),

    id: normalizeId(item.id),

    name: toText(item.name ?? item.title ?? item.label),

    issuer: toText(item.issuer ?? item.organization),

    issueDate: normalizeMonth(item.issueDate ?? item.date),

    expiryDate: normalizeMonth(item.expiryDate),

    credentialId: toText(item.credentialId),

    credentialUrl: normalizeUrl(item.credentialUrl ?? item.url),
  }));
};

// Languages
const normalizeLanguages = (value) => {
  const items = typeof value === "string" ? [value] : toArray(value);

  const records = items.map((item) =>
    typeof item === "string" ? { name: item } : item,
  );

  return normalizeItems(records, (item) => ({
    ...createLanguage(),

    id: normalizeId(item.id),

    name: toText(item.name ?? item.language),

    proficiency: toText(item.proficiency),
  }));
};

// Achievements
const normalizeAchievements = (value) => {
  const items = typeof value === "string" ? [value] : toArray(value);

  const records = items.map((item) =>
    typeof item === "string" ? { title: item } : item,
  );

  return normalizeItems(records, (item) => ({
    ...createAchievement(),

    id: normalizeId(item.id),

    title: toText(item.title ?? item.name),

    issuer: toText(item.issuer),

    date: normalizeMonth(item.date),

    description: normalizeDescription(item.description ?? item.desc),
  }));
};

export const normalizeResume = (input, options = {}) => {
  const data = isObject(input) ? input : {};

  const requestedType = options.resumeType ?? data.resumeType ?? data.type;

  const resumeType =
    requestedType === RESUME_TYPES.EXPERIENCED
      ? RESUME_TYPES.EXPERIENCED
      : RESUME_TYPES.FRESHER;

  const defaults = createDefaultResume(resumeType);

  return {
    ...defaults,

    id: normalizeId(data.id ?? data._id),
    isFavorite: data.isFavorite === true,
    schemaVersion: SCHEMA_VERSION,

    title: toText(data.title).trim() || defaults.title,

    resumeType,

    personalInfo: normalizePersonalInfo(data.personalInfo),

    summary: toText(data.summary ?? data.personalInfo?.summary),

    education: normalizeEducation(data.education),

    experience: normalizeExperience(data.experience),

    projects: normalizeProjects(data.projects),

    skills: normalizeSkills(data.skills),

    certifications: normalizeCertifications(data.certifications),

    languages: normalizeLanguages(data.languages),

    achievements: normalizeAchievements(data.achievements),

    template: normalizeTemplateId(options.template ?? data.template),

    customization: sanitizeCustomization(data.customization),

    sectionOrder: sanitizeSectionOrder(data.sectionOrder, resumeType),

    hiddenSections: sanitizeHiddenSections(data.hiddenSections, resumeType),
  };
};
