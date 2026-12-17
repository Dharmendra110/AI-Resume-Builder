import {
  validateResume,
} from "./formValidation.js";

import {
  getVisibleSectionIds,
  getRenderableItems,
  hasSectionData,
} from "./resumeRendering.js";

import {
  cleanText,
} from "./resumeFormatting.js";

const SECTION_NAMES = {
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


function formatFieldName(field) {
  return String(field)
    .replace(
      /([A-Z])/g,
      " $1"
    )
    .replace(
      /^./,
      (character) =>
        character.toUpperCase()
    );
}


function formatValidationError(
  path,
  message,
  resume
) {
  const parts =
    path.split(".");

  const sectionId =
    parts[0];

  const sectionName =
    SECTION_NAMES[sectionId] ??
    sectionId;

  if (parts.length === 2) {
    return {
      sectionId,

      label:
        `${sectionName}: ${formatFieldName(parts[1])}`,

      message,
    };
  }

  const itemId =
    parts[1];

  const field =
    parts[2];

  const items =
    resume[sectionId] ?? [];

  const index =
    items.findIndex(
      (item) => item.id === itemId
    );

  return {
    sectionId,

    itemId,

    label:
      `${sectionName} ${index >= 0 ? index + 1 : ""}: ${formatFieldName(field)}`,

    message,
  };
}


export function validateResumeExport(
  resume,
  {
    pageCount = 1,
  } = {}
) {
  const errors = [];

  const warnings = [];

  if (!resume) {
    return {
      valid: false,

      errors: [
        {
          label: "Resume",

          message:
            "No resume is available.",
        },
      ],

      warnings,
    };
  }

  const visibleSections =
    getVisibleSectionIds(resume);

  if (!visibleSections.length) {
    errors.push({
      label: "Resume",

      message:
        "Add resume information before exporting.",
    });
  }

  // Ignore completely blank repeatable rows.
  // Hidden sections are handled by validateResume.

  const validationData = {
    ...resume,
  };

  const repeatableSections = [
    "education",
    "experience",
    "projects",
    "certifications",
    "achievements",
    "languages",
  ];

  for (
    const sectionId of repeatableSections
  ) {
    validationData[sectionId] =
      getRenderableItems(
        resume,
        sectionId
      );
  }

  const result =
    validateResume(validationData);

  for (
    const [path, message]
    of Object.entries(result.errors)
  ) {
    errors.push(
      formatValidationError(
        path,
        message,
        resume
      )
    );
  }

  // Recommendations

  if (
    !visibleSections.includes("summary")
  ) {
    warnings.push({
      label: "Professional Summary",

      message:
        "Consider adding a concise professional summary.",
    });
  }

  if (
    !visibleSections.includes("skills")
  ) {
    warnings.push({
      label: "Skills",

      message:
        "Consider including relevant skills.",
    });
  }

  if (
    !visibleSections.includes("education")
  ) {
    warnings.push({
      label: "Education",

      message:
        "No education section is included.",
    });
  }

  if (
    resume.resumeType === "fresher" &&
    !visibleSections.includes("projects")
  ) {
    warnings.push({
      label: "Projects",

      message:
        "Relevant projects can help demonstrate your practical skills.",
    });
  }

  if (
    resume.resumeType === "experienced" &&
    !visibleSections.includes("experience")
  ) {
    warnings.push({
      label: "Work Experience",

      message:
        "No professional experience is included.",
    });
  }

  // Professional title recommendation

  if (
    !cleanText(
      resume.personalInfo?.jobTitle
    )
  ) {
    warnings.push({
      label: "Professional Title",

      message:
        "Consider adding a role-specific professional title.",
    });
  }

  // Warn about populated hidden sections

  const hiddenSections =
    resume.hiddenSections ?? [];

  for (const sectionId of hiddenSections) {
    if (
      sectionId !== "personalInfo" &&
      hasSectionData(resume, sectionId)
    ) {
      warnings.push({
        label:
          SECTION_NAMES[sectionId] ??
          sectionId,

        message:
          "This section contains information but is hidden from the exported resume.",
      });
    }
  }

  // Resume length guidance

  if (pageCount > 3) {
    warnings.push({
      label: "Resume Length",

      message:
        `Your resume contains ${pageCount} pages. Review whether all included information is relevant.`,
    });
  }

  return {
    valid: errors.length === 0,

    errors,

    warnings,
  };
}