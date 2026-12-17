import test from "node:test";

import assert from "node:assert/strict";

import {
  createDefaultResume,
  createEducation,
} from "../src/constants/defaultResume.js";

import {
  getResumeFilename,
  sanitizeFilename,
} from "../src/utils/pdfUtils.js";

import {
  validateResumeExport,
} from "../src/utils/exportValidation.js";

import {
  A4_PAGE,
  getPageContentHeight,
} from "../src/utils/pagination.js";


function createValidResume() {
  const resume =
    createDefaultResume("fresher");

  resume.title =
    "Developer Resume";

  resume.personalInfo = {
    ...resume.personalInfo,

    fullName: "Alex Morgan",

    jobTitle: "Full Stack Developer",

    email: "alex@example.com",

    phone: "+91 9876543210",
  };

  return resume;
}


// 1

test("A4 page width is correct", () => {
  assert.equal(
    A4_PAGE.widthMm,
    210
  );
});


// 2

test("A4 page height is correct", () => {
  assert.equal(
    A4_PAGE.heightMm,
    297
  );
});


// 3

test("page margin reduces available height", () => {
  assert.ok(
    getPageContentHeight(20) <
    getPageContentHeight(8)
  );
});


// 4

test("filename is generated from resume data", () => {
  const resume =
    createValidResume();

  assert.equal(
    getResumeFilename(resume),

    "Alex_Morgan_Developer_Resume"
  );
});


// 5

test("invalid filename characters are removed", () => {
  const filename =
    sanitizeFilename(
      'Resume: "Developer" / 2026'
    );

  assert.equal(
    /[<>:"/\\|?*]/.test(filename),
    false
  );
});


// 6

test("empty resume cannot be exported", () => {
  const resume =
    createDefaultResume();

  const result =
    validateResumeExport(resume);

  assert.equal(
    result.valid,
    false
  );
});


// 7

test("invalid email blocks export", () => {
  const resume =
    createValidResume();

  resume.personalInfo.email =
    "invalid-email";

  const result =
    validateResumeExport(resume);

  assert.equal(
    result.valid,
    false
  );
});


// 8

test("warnings do not block a valid resume", () => {
  const resume =
    createValidResume();

  const result =
    validateResumeExport(resume);

  assert.equal(
    result.valid,
    true
  );

  assert.ok(
    result.warnings.length > 0
  );
});


// 9

test("completely empty education row is ignored", () => {
  const resume =
    createValidResume();

  resume.education = [
    createEducation(),
  ];

  const result =
    validateResumeExport(resume);

  assert.equal(
    result.valid,
    true
  );
});


// 10

test("partially filled education is validated", () => {
  const resume =
    createValidResume();

  resume.education = [
    {
      ...createEducation(),

      institution: "Example College",

      degree: "",
    },
  ];

  const result =
    validateResumeExport(resume);

  assert.equal(
    result.valid,
    false
  );
});


// 11

test("hidden populated sections generate warning", () => {
  const resume =
    createValidResume();

  resume.skills.technical = [
    "JavaScript",
  ];

  resume.hiddenSections = [
    "skills",
  ];

  const result =
    validateResumeExport(resume);

  assert.ok(
    result.warnings.some(
      (warning) =>
        warning.message.includes("hidden")
    )
  );
});


// 12

test("long resume generates length warning", () => {
  const resume =
    createValidResume();

  const result =
    validateResumeExport(
      resume,
      {
        pageCount: 5,
      }
    );

  assert.ok(
    result.warnings.some(
      (warning) =>
        warning.label === "Resume Length"
    )
  );
});``