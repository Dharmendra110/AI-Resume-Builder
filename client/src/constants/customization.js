export const FONT_OPTIONS = [
  {
    label: "Arial",
    value: "Arial",
  },
  {
    label: "Calibri",
    value: "Calibri",
  },
  {
    label: "Georgia",
    value: "Georgia",
  },
  {
    label: "Times New Roman",
    value: "Times New Roman",
  },
  {
    label: "Inter",
    value: "Inter",
  },
];

export const COLOR_OPTIONS = [
  "#111827",
  "#475569",
  "#4f46e5",
  "#0369a1",
  "#047857",
  "#9f1239",
  "#b45309",
  "#1e293b",
];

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

export const CUSTOMIZATION_PRESETS = [
  {
    id: "compact",
    label: "Compact",

    description:
      "Use space efficiently for content-heavy resumes.",

    settings: {
      fontSize: 9.5,
      lineHeight: 1.2,
      sectionSpacing: 5,
      pageMargin: 9,
    },
  },

  {
    id: "balanced",
    label: "Balanced",

    description:
      "A balanced combination of readability and spacing.",

    settings: {
      fontSize: 10.5,
      lineHeight: 1.4,
      sectionSpacing: 10,
      pageMargin: 12,
    },
  },

  {
    id: "spacious",
    label: "Spacious",

    description:
      "Larger typography and more visual breathing room.",

    settings: {
      fontSize: 11.5,
      lineHeight: 1.6,
      sectionSpacing: 14,
      pageMargin: 16,
    },
  },
];