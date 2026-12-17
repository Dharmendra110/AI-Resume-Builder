import {
  FONT_OPTIONS,
  CUSTOMIZATION_LIMITS,
  DEFAULT_CUSTOMIZATION,
  CUSTOMIZATION_PRESETS,
} from "../constants/customization.js";

import {
  getTemplateById,
} from "../constants/templates.js";

import {
  getDefaultSectionOrder,
} from "../constants/resumeSections.js";


// Validate hexadecimal color

export function isValidAccentColor(value) {
  return (
    typeof value === "string" &&
    /^#[0-9a-f]{6}$/i.test(value)
  );
}


// Validate font family

export function isValidFontFamily(value) {
  return FONT_OPTIONS.some(
    (font) => font.value === value
  );
}


// Clamp and round numeric values

export function sanitizeNumericSetting(
  key,
  value
) {
  const limits =
    CUSTOMIZATION_LIMITS[key];

  if (!limits) return undefined;

  const fallback =
    DEFAULT_CUSTOMIZATION[key];

  if (
    value == null ||
    typeof value === "boolean" ||
    String(value).trim() === ""
  ) {
    return fallback;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  const bounded = Math.min(
    limits.max,
    Math.max(limits.min, number)
  );

  const steps = Math.round(
    (bounded - limits.min) / limits.step
  );

  const rounded =
    limits.min + steps * limits.step;

  return Number(rounded.toFixed(2));
}


// Complete customization normalization

export function sanitizeCustomization(
  input = {}
) {
  const settings = {
    ...DEFAULT_CUSTOMIZATION,
    ...input,
  };

  return {
    fontFamily:
      isValidFontFamily(settings.fontFamily)
        ? settings.fontFamily
        : DEFAULT_CUSTOMIZATION.fontFamily,

    fontSize: sanitizeNumericSetting(
      "fontSize",
      settings.fontSize
    ),

    accentColor:
      isValidAccentColor(settings.accentColor)
        ? settings.accentColor.toLowerCase()
        : DEFAULT_CUSTOMIZATION.accentColor,

    lineHeight: sanitizeNumericSetting(
      "lineHeight",
      settings.lineHeight
    ),

    sectionSpacing: sanitizeNumericSetting(
      "sectionSpacing",
      settings.sectionSpacing
    ),

    pageMargin: sanitizeNumericSetting(
      "pageMargin",
      settings.pageMargin
    ),

    pageSize: "A4",
  };
}


// Get recommended settings for a template

export function getTemplateCustomization(
  templateId
) {
  const template =
    getTemplateById(templateId);

  return sanitizeCustomization({
    ...DEFAULT_CUSTOMIZATION,

    accentColor: template.accentColor,
  });
}


// Get a compact, balanced or spacious preset

export function getCustomizationPreset(id) {
  return CUSTOMIZATION_PRESETS.find(
    (preset) => preset.id === id
  );
}


// Ensure section order is valid

export function sanitizeSectionOrder(
  order,
  resumeType
) {
  const defaults =
    getDefaultSectionOrder(resumeType);

  const allowed = new Set(defaults);

  const supplied = Array.isArray(order)
    ? order
    : [];

  return [
    ...new Set([
      "personalInfo",
      ...supplied,
      ...defaults,
    ]),
  ].filter((id) => allowed.has(id));
}


// Validate hidden sections

export function sanitizeHiddenSections(
  hiddenSections,
  resumeType
) {
  const allowed = new Set(
    getDefaultSectionOrder(resumeType)
  );

  if (!Array.isArray(hiddenSections)) {
    return [];
  }

  return [...new Set(hiddenSections)]
    .filter(
      (id) =>
        id !== "personalInfo" &&
        allowed.has(id)
    );
}


// Move a section safely

export function moveResumeSection(
  order,
  fromIndex,
  toIndex,
  resumeType
) {
  const sections =
    sanitizeSectionOrder(
      order,
      resumeType
    );

  if (
    !Number.isInteger(fromIndex) ||
    !Number.isInteger(toIndex) ||
    fromIndex <= 0 ||
    toIndex <= 0 ||
    fromIndex >= sections.length ||
    toIndex >= sections.length
  ) {
    return sections;
  }

  const next = [...sections];

  const [section] = next.splice(
    fromIndex,
    1
  );

  next.splice(
    toIndex,
    0,
    section
  );

  return next;
}