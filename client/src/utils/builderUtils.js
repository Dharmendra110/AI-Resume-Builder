import {
  BUILDER_SECTIONS,
} from "../constants/builder.js";

import {
  getDefaultSectionOrder,
} from "../constants/resumeSections.js";

import {
  hasItemContent,
} from "./resumeUtils.js";

export function getBuilderSections(resume) {
  const order =
    resume?.sectionOrder?.length
      ? resume.sectionOrder
      : getDefaultSectionOrder(resume?.resumeType);

  const uniqueSections = [
    ...new Set(order),
  ];

  return uniqueSections
    .filter((id) => BUILDER_SECTIONS[id])
    .map((id) => BUILDER_SECTIONS[id]);
}

function hasText(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

export function hasSectionContent(resume, sectionId) {
  if (!resume) return false;

  switch (sectionId) {
    case "personalInfo": {
      const info = resume.personalInfo ?? {};

      return (
        hasText(info.fullName) &&
        hasText(info.email) &&
        hasText(info.phone)
      );
    }

    case "summary":
      return hasText(resume.summary);

    case "skills": {
      const skills = resume.skills ?? {};

      return ["technical", "soft", "tools"].some(
        (key) =>
          Array.isArray(skills[key]) &&
          skills[key].some(hasText)
      );
    }

    default: {
      const items = resume[sectionId];

      return (
        Array.isArray(items) &&
        items.some(hasItemContent)
      );
    }
  }
}

export function clampZoom(value, min, max) {
  return Math.min(
    max,
    Math.max(min, value)
  );
}

export function getResumeFilename(title) {
  const filename = (title || "resume")
    .trim()
    // eslint-disable-next-line no-control-regex
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-")
    .replace(/[. ]+$/, "")
    .slice(0, 100);

  return filename || "resume";
}