import test from "node:test";

import assert from "node:assert/strict";

import {
  createDefaultResume,
  createEducation,
} from "../src/constants/defaultResume.js";

import {
  createSampleResume,
} from "../src/utils/sampleResume.js";

import {
  toLegacyResume,
  fromLegacyResume,
  toLegacyTemplate,
} from "../src/utils/legacyResume.js";

import {
  calculateResumeProgress,
} from "../src/utils/resumeProgress.js";

import {
  monthToDate,
  dateToMonth,
  formatDateRange,
} from "../src/utils/date.util.js";

// Test 1
test("converts canonical resume into legacy format", () => {
  const resume = createDefaultResume();

  resume.personalInfo.githubUrl =
    "https://github.com/example";

  resume.summary = "Software Developer";

  const legacy = toLegacyResume(resume);

  assert.equal(
    legacy.personalInfo.githubURL,
    "https://github.com/example"
  );

  assert.equal(
    legacy.personalInfo.summary,
    "Software Developer"
  );
});

// Test 2
test("preserves legacy form updates", () => {
  const resume = createDefaultResume();

  const legacy = toLegacyResume(resume);

  legacy.personalInfo.githubURL = "github";

  const updated = fromLegacyResume(
    legacy,
    resume
  );

  assert.equal(
    updated.personalInfo.githubUrl,
    "github"
  );
});

// Test 3
test("preserves education record ID", () => {
  const resume = createDefaultResume();

  resume.education.push({
    ...createEducation(),
    institution: "ABC College",
  });

  const legacy = toLegacyResume(resume);

  legacy.education[0].school = "XYZ College";

  const updated = fromLegacyResume(
    legacy,
    resume
  );

  assert.equal(
    updated.education[0].id,
    resume.education[0].id
  );

  assert.equal(
    updated.education[0].institution,
    "XYZ College"
  );
});

// Test 4
test("legacy mutations do not mutate canonical state", () => {
  const resume = createSampleResume();

  const legacy = toLegacyResume(resume);

  legacy.projects[0].technologies.push(
    "Docker"
  );

  assert.equal(
    resume.projects[0].technologies.includes(
      "Docker"
    ),
    false
  );
});

// Test 5
test("empty resume has zero completion", () => {
  const resume = createDefaultResume();

  assert.equal(
    calculateResumeProgress(resume),
    0
  );
});

// Test 6
test("complete sample resume has 100 percent completion", () => {
  const resume = createSampleResume();

  assert.equal(
    calculateResumeProgress(resume),
    100
  );
});

// Test 7
test("supports legacy template IDs", () => {
  assert.equal(
    toLegacyTemplate("classic"),
    "template1"
  );

  assert.equal(
    toLegacyTemplate("modern"),
    "template2"
  );
});

// Test 8
test("converts month without timezone shift", () => {
  const date = monthToDate("2026-11");

  assert.equal(
    dateToMonth(date),
    "2026-11"
  );
});

// Test 9
test("formats current employment date range", () => {
  assert.equal(
    formatDateRange("2026-01", "", true),
    "Jan 2026 – Present"
  );
});