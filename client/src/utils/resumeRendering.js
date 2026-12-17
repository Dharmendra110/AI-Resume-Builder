import {
  getDefaultSectionOrder,
} from "../constants/resumeSections.js";

import {
  cleanText,
  getSafeResumeUrl,
  formatResumeList,
} from "./resumeFormatting.js";

export const SECTION_TITLES = {
  personalInfo: "Personal Information",
  summary: "Professional Summary",
  education: "Education",
  experience: "Work Experience",
  projects: "Projects",
  skills: "Skills",
  certifications: "Certifications",
  achievements: "Achievements",
  languages: "Languages",
};

const SECTION_FIELDS = {
  education: [
    "institution",
    "degree",
    "fieldOfStudy",
    "location",
    "grade",
    "description",
  ],

  experience: [
    "company",
    "jobTitle",
    "location",
    "description",
  ],

  projects: [
    "title",
    "description",
  ],

  certifications: [
    "name",
    "issuer",
    "credentialId",
  ],

  achievements: [
    "title",
    "issuer",
    "description",
  ],

  languages: [
    "name",
  ],
};

export function isRenderableItem(
  sectionId,
  item
) {
  if (!item || typeof item !== "object") {
    return false;
  }

  const fields =
    SECTION_FIELDS[sectionId] ?? [];

  const hasText = fields.some(
    (field) =>
      Boolean(cleanText(item[field]))
  );

  if (sectionId === "projects") {
    return (
      hasText ||
      formatResumeList(
        item.technologies
      ).length > 0 ||
      Boolean(
        getSafeResumeUrl(item.githubUrl)
      ) ||
      Boolean(
        getSafeResumeUrl(item.liveUrl)
      )
    );
  }

  if (sectionId === "certifications") {
    return (
      hasText ||
      Boolean(
        getSafeResumeUrl(
          item.credentialUrl
        )
      )
    );
  }

  return hasText;
}

export function getRenderableItems(
  resume,
  sectionId
) {
  const items = resume?.[sectionId];

  if (!Array.isArray(items)) {
    return [];
  }

  return items.filter(
    (item) =>
      isRenderableItem(sectionId, item)
  );
}

export function hasSectionData(
  resume,
  sectionId
) {
  if (!resume) return false;

  if (sectionId === "personalInfo") {
    const info =
      resume.personalInfo ?? {};

    const textFields = [
      "fullName",
      "jobTitle",
      "email",
      "phone",
      "location",
    ];

    return (
      textFields.some(
        (field) =>
          Boolean(cleanText(info[field]))
      ) ||
      Boolean(
        getSafeResumeUrl(
          info.githubUrl,
          "github.com"
        )
      ) ||
      Boolean(
        getSafeResumeUrl(
          info.linkedinUrl,
          "linkedin.com"
        )
      ) ||
      Boolean(
        getSafeResumeUrl(info.portfolioUrl)
      )
    );
  }

  if (sectionId === "summary") {
    return Boolean(
      cleanText(resume.summary)
    );
  }

  if (sectionId === "skills") {
    return [
      "technical",
      "soft",
      "tools",
    ].some(
      (category) =>
        formatResumeList(
          resume.skills?.[category]
        ).length > 0
    );
  }

  return (
    getRenderableItems(
      resume,
      sectionId
    ).length > 0
  );
}

export function getVisibleSectionIds(
  resume
) {
  const defaults =
    getDefaultSectionOrder(
      resume?.resumeType
    );

  const preferredOrder =
    Array.isArray(resume?.sectionOrder)
      ? resume.sectionOrder
      : defaults;

  const order = [
    ...new Set([
      "personalInfo",
      ...preferredOrder,
      ...defaults,
    ]),
  ].filter(
    (id) =>
      Object.hasOwn(SECTION_TITLES, id)
  );

  const hidden = new Set(
    Array.isArray(resume?.hiddenSections)
      ? resume.hiddenSections
      : []
  );

  return order.filter((id) => {
    // Personal information cannot be hidden manually,
    // but an entirely empty header is not rendered.

    if (
      id !== "personalInfo" &&
      hidden.has(id)
    ) {
      return false;
    }

    return hasSectionData(resume, id);
  });
}