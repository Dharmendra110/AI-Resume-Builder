import test from "node:test";

import assert from "node:assert/strict";

import {
  TEMPLATES,
  normalizeTemplateId,
  getTemplateById,
} from "../src/constants/templates.js";

import {
  createDefaultResume,
} from "../src/constants/defaultResume.js";

import {
  filterTemplates,
  getTemplateDefaults,
  createTemplatePreviewData,
  getTemplatePatch,
} from "../src/utils/templateUtils.js";


test("six templates are available", () => {
  assert.equal(
    TEMPLATES.length,
    6
  );
});


test("template IDs are unique", () => {
  const ids = TEMPLATES.map(
    (template) => template.id
  );

  assert.equal(
    new Set(ids).size,
    6
  );
});


test("legacy template1 maps to classic", () => {
  assert.equal(
    normalizeTemplateId("template1"),
    "classic"
  );
});


test("legacy template2 maps to modern", () => {
  assert.equal(
    normalizeTemplateId("template2"),
    "modern"
  );
});


test("invalid template uses classic fallback", () => {
  assert.equal(
    normalizeTemplateId("unknown"),
    "classic"
  );
});


test("all six template IDs are supported", () => {
  for (const template of TEMPLATES) {
    assert.equal(
      normalizeTemplateId(template.id),
      template.id
    );
  }
});


test("technical filter returns developer", () => {
  const results = filterTemplates(
    TEMPLATES,
    {
      category: "technical",
    }
  );

  assert.deepEqual(
    results.map((item) => item.id),
    ["developer"]
  );
});


test("template search is case insensitive", () => {
  const results = filterTemplates(
    TEMPLATES,
    {
      search: "EXECUTIVE",
    }
  );

  assert.equal(
    results[0].id,
    "executive"
  );
});


test("unknown search returns empty results", () => {
  assert.deepEqual(
    filterTemplates(TEMPLATES, {
      search: "zzzz-not-found",
    }),
    []
  );
});


test("developer default uses recommended color", () => {
  assert.equal(
    getTemplateDefaults("developer").accentColor,

    getTemplateById("developer").accentColor
  );
});


test("template preview preserves source resume", () => {
  const resume = createDefaultResume();

  const original = structuredClone(resume);

  const preview = createTemplatePreviewData(
    resume,
    "executive",
    {
      useDefaultColor: true,
    }
  );

  assert.deepEqual(resume, original);

  assert.equal(
    preview.template,
    "executive"
  );

  assert.equal(
    preview.id,
    resume.id
  );
});


test("template patch contains no resume content", () => {
  const resume = createDefaultResume();

  const patch = getTemplatePatch(
    resume,
    "modern"
  );

  assert.deepEqual(
    Object.keys(patch).sort(),
    ["customization", "template"]
  );
});


test("template change preserves custom color", () => {
  const resume = createDefaultResume();

  resume.customization.accentColor =
    "#9f1239";

  const patch = getTemplatePatch(
    resume,
    "developer"
  );

  assert.equal(
    patch.customization.accentColor,
    "#9f1239"
  );
});


test("recommended color can be applied explicitly", () => {
  const resume = createDefaultResume();

  const patch = getTemplatePatch(
    resume,
    "fresher",
    {
      useDefaultColor: true,
    }
  );

  assert.equal(
    patch.customization.accentColor,
    "#047857"
  );
});


test("template change preserves resume content and order", () => {
  const resume = createDefaultResume();

  resume.personalInfo.fullName =
    "Alex Morgan";

  resume.skills.technical = [
    "React",
    "Node.js",
  ];

  const updated = {
    ...resume,

    ...getTemplatePatch(
      resume,
      "developer"
    ),
  };

  assert.equal(
    updated.id,
    resume.id
  );

  assert.deepEqual(
    updated.personalInfo,
    resume.personalInfo
  );

  assert.deepEqual(
    updated.skills,
    resume.skills
  );

  assert.deepEqual(
    updated.sectionOrder,
    resume.sectionOrder
  );

  assert.equal(
    updated.template,
    "developer"
  );
});