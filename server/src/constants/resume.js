export const RESUME_TYPES = [
  "fresher",
  "experienced",
];

export const TEMPLATE_IDS = [
  "classic",
  "modern",
  "minimal",
  "developer",
  "fresher",
  "executive",
];

export const RESUME_SECTION_IDS = [
  "personalInfo",
  "summary",
  "education",
  "experience",
  "projects",
  "skills",
  "certifications",
  "achievements",
  "languages",
];

export const FRESHER_SECTION_ORDER = [
  "personalInfo",
  "summary",
  "education",
  "skills",
  "projects",
  "experience",
  "certifications",
  "achievements",
  "languages",
];

export const EXPERIENCED_SECTION_ORDER = [
  "personalInfo",
  "summary",
  "experience",
  "skills",
  "projects",
  "education",
  "certifications",
  "achievements",
  "languages",
];

export function getDefaultSectionOrder(
  resumeType
) {
  return [
    ...(
      resumeType === "experienced"
        ? EXPERIENCED_SECTION_ORDER
        : FRESHER_SECTION_ORDER
    ),
  ];
}

export const FONT_FAMILIES = [
  "Arial",
  "Calibri",
  "Georgia",
  "Times New Roman",
  "Inter",
];

export const TEMPLATE_COLORS = {
  classic: "#111827",
  modern: "#4f46e5",
  minimal: "#475569",
  developer: "#0369a1",
  fresher: "#047857",
  executive: "#1e293b",
};

export const CUSTOMIZATION_LIMITS = {
  fontSize: {
    min: 9,
    max: 13,
    step: 0.5,
  },

  lineHeight: {
    min: 1.2,
    max: 1.8,
    step: 0.1,
  },

  sectionSpacing: {
    min: 4,
    max: 20,
    step: 1,
  },

  pageMargin: {
    min: 8,
    max: 20,
    step: 1,
  },
};

export const DEFAULT_CUSTOMIZATION = {
  fontFamily: "Arial",
  fontSize: 10.5,
  accentColor: "#111827",
  lineHeight: 1.4,
  sectionSpacing: 10,
  pageMargin: 12,
  pageSize: "A4",
};

export function getTemplateCustomization(
  template
) {
  return {
    ...DEFAULT_CUSTOMIZATION,

    accentColor:
      TEMPLATE_COLORS[template] ??
      DEFAULT_CUSTOMIZATION.accentColor,
  };
}