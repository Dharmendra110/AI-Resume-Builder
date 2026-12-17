import { ATS_TEMPLATE_PROFILES } from "../../../constants/ats.js";

import { createCategory, scoreChecks } from "../../../utils/ats/scoreUtils.js";

export function analyzeFormatting(resume) {
  const settings = resume.customization ?? {};

  const profile = Object.hasOwn(ATS_TEMPLATE_PROFILES, resume.template)
    ? ATS_TEMPLATE_PROFILES[resume.template]
    : null;

  const checks = [
    {
      id: "template",
      label: "Known resume template",
      passed: Boolean(profile),
    },

    {
      id: "reading_order",
      label: "Lower-risk template reading order",
      passed: Boolean(profile) && !profile.readingOrderRisk,
    },

    {
      id: "font_size",
      label: "Readable font size",
      passed:
        Number(settings.fontSize) >= 10 && Number(settings.fontSize) <= 12,
    },

    {
      id: "font_family",
      label: "Common professional font",
      passed: [
        "Arial",
        "Calibri",
        "Georgia",
        "Times New Roman",
        "Inter",
      ].includes(settings.fontFamily),
    },

    {
      id: "page_margin",
      label: "Suitable page margins",
      passed:
        Number(settings.pageMargin) >= 10 && Number(settings.pageMargin) <= 20,
    },

    {
      id: "line_height",
      label: "Readable line spacing",
      passed:
        Number(settings.lineHeight) >= 1.2 &&
        Number(settings.lineHeight) <= 1.8,
    },

    {
      id: "page_size",
      label: "Standard A4 page configuration",
      passed: settings.pageSize === "A4",
    },

    {
      id: "section_order",
      label: "Personal information appears first",
      passed: resume.sectionOrder?.[0] === "personalInfo",
    },
  ];

  return createCategory(
    "formatting",

    scoreChecks(checks),

    {
      checks,

      inspectionType: "configuration_only",

      note: "Actual exported PDF reading order and text extraction have not been tested.",
    },
  );
}
