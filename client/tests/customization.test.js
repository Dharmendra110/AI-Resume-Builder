import test from "node:test";

import assert from "node:assert/strict";

import {
  DEFAULT_CUSTOMIZATION,
} from "../src/constants/customization.js";

import {
  createDefaultResume,
} from "../src/constants/defaultResume.js";

import {
  isValidAccentColor,
  isValidFontFamily,
  sanitizeNumericSetting,
  sanitizeCustomization,
  getTemplateCustomization,
  getCustomizationPreset,
  sanitizeSectionOrder,
  sanitizeHiddenSections,
  moveResumeSection,
} from "../src/utils/customizationUtils.js";


// 1

test("valid HEX color is accepted", () => {
  assert.equal(
    isValidAccentColor("#0369a1"),
    true
  );
});


// 2

test("invalid HEX color is rejected", () => {
  assert.equal(
    isValidAccentColor("#123"),
    false
  );
});


// 3

test("supported font is accepted", () => {
  assert.equal(
    isValidFontFamily("Arial"),
    true
  );
});


// 4

test("unknown font uses fallback", () => {
  const settings =
    sanitizeCustomization({
      fontFamily: "unknown-font",
    });

  assert.equal(
    settings.fontFamily,
    DEFAULT_CUSTOMIZATION.fontFamily
  );
});


// 5

test("font size is clamped to maximum", () => {
  assert.equal(
    sanitizeNumericSetting(
      "fontSize",
      100
    ),
    13
  );
});


// 6

test("page margin is clamped to minimum", () => {
  assert.equal(
    sanitizeNumericSetting(
      "pageMargin",
      -10
    ),
    8
  );
});


// 7

test("invalid line height uses fallback", () => {
  assert.equal(
    sanitizeNumericSetting(
      "lineHeight",
      "invalid"
    ),
    1.4
  );
});


// 8

test("font size follows configured step", () => {
  assert.equal(
    sanitizeNumericSetting(
      "fontSize",
      10.7
    ),
    10.5
  );
});


// 9

test("empty settings return defaults", () => {
  assert.deepEqual(
    sanitizeCustomization({}),
    DEFAULT_CUSTOMIZATION
  );
});


// 10

test("unsupported paper size is normalized", () => {
  assert.equal(
    sanitizeCustomization({
      pageSize: "unknown",
    }).pageSize,
    "A4"
  );
});


// 11

test("developer uses recommended color", () => {
  assert.equal(
    getTemplateCustomization(
      "developer"
    ).accentColor,
    "#0369a1"
  );
});


// 12

test("compact preset is available", () => {
  const preset =
    getCustomizationPreset("compact");

  assert.equal(
    preset.settings.fontSize,
    9.5
  );
});


// 13

test("personal information remains first", () => {
  const order = sanitizeSectionOrder(
    [
      "skills",
      "personalInfo",
      "summary",
    ],
    "fresher"
  );

  assert.equal(
    order[0],
    "personalInfo"
  );
});


// 14

test("duplicate sections are removed", () => {
  const order = sanitizeSectionOrder(
    [
      "summary",
      "summary",
      "skills",
    ],
    "fresher"
  );

  assert.equal(
    order.filter(
      (id) => id === "summary"
    ).length,
    1
  );
});


// 15

test("unknown sections are excluded", () => {
  const order = sanitizeSectionOrder(
    ["unknown-section"],
    "fresher"
  );

  assert.equal(
    order.includes("unknown-section"),
    false
  );
});


// 16

test("personal information cannot be hidden", () => {
  const hidden =
    sanitizeHiddenSections(
      [
        "personalInfo",
        "education",
      ],
      "fresher"
    );

  assert.deepEqual(
    hidden,
    ["education"]
  );
});


// 17

test("section reordering works", () => {
  const resume =
    createDefaultResume("fresher");

  const order =
    resume.sectionOrder;

  const next = moveResumeSection(
    order,
    2,
    1,
    "fresher"
  );

  assert.equal(
    next[1],
    order[2]
  );

  assert.equal(
    next[0],
    "personalInfo"
  );
});


// 18

test("personal information cannot be moved", () => {
  const resume =
    createDefaultResume();

  const next = moveResumeSection(
    resume.sectionOrder,
    0,
    3,
    resume.resumeType
  );

  assert.deepEqual(
    next,
    resume.sectionOrder
  );
});


// 19

test("invalid section position is ignored", () => {
  const resume =
    createDefaultResume();

  const next = moveResumeSection(
    resume.sectionOrder,
    2,
    100,
    resume.resumeType
  );

  assert.deepEqual(
    next,
    resume.sectionOrder
  );
});


// 20

test("customization update preserves resume content", () => {
  const resume =
    createDefaultResume();

  resume.personalInfo.fullName =
    "Alex Morgan";

  const updated = {
    ...resume,

    customization:
      sanitizeCustomization({
        ...resume.customization,
        fontSize: 12,
      }),
  };

  assert.equal(
    updated.id,
    resume.id
  );

  assert.deepEqual(
    updated.personalInfo,
    resume.personalInfo
  );

  assert.equal(
    updated.customization.fontSize,
    12
  );
});


// 21

test("reset style preserves template and section order", () => {
  const resume =
    createDefaultResume();

  resume.template = "developer";

  const reset = {
    ...resume,

    customization:
      getTemplateCustomization(
        resume.template
      ),
  };

  assert.equal(
    reset.template,
    "developer"
  );

  assert.deepEqual(
    reset.sectionOrder,
    resume.sectionOrder
  );

  assert.equal(
    reset.id,
    resume.id
  );
});