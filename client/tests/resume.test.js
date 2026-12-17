import test from "node:test";
import assert from "node:assert/strict";

import {
  createDefaultResume,
  createEducation,
} from "../src/constants/defaultResume.js";

import {
  normalizeResume,
} from "../src/utils/normalizeResume.js";

import {
  normalizeStringArray,
  normalizeUrl,
  hasResumeContent,
  moveArrayItem,
} from "../src/utils/resumeUtils.js";

import {
  createSampleResume,
} from "../src/utils/sampleResume.js";

// Test 1
test("creates a default resume", () => {
  const resume = createDefaultResume();

  assert.equal(resume.resumeType, "fresher");

  assert.equal(resume.template, "classic");

  assert.deepEqual(resume.education, []);

  assert.deepEqual(resume.experience, []);

  assert.equal(resume.summary, "");
});

// Test 2
test("creates unique resume IDs", () => {
  const first = createDefaultResume();
  const second = createDefaultResume();

  assert.notEqual(first.id, second.id);

  assert.notEqual(
    first.personalInfo,
    second.personalInfo
  );
});

// Test 3
test("creates unique education IDs", () => {
  const first = createEducation();
  const second = createEducation();

  assert.notEqual(first.id, second.id);
});

// Test 4
test("normalizes legacy resume data", () => {
  const oldResume = {
    personalInfo: {
      fullName: "Alex",
      githubURL: "github.com/example",
      summary: "Software Developer",
    },

    education: [
      {
        school: "ABC College",
        degree: "B.Tech",
      },
    ],

    experience: {},

    projects: [
      {
        title: "Todo App",
        desc: "Developed a MERN app.",
      },
    ],

    template: "template1",
  };

  const resume = normalizeResume(oldResume);

  assert.equal(
    resume.personalInfo.githubUrl,
    "https://github.com/example"
  );

  assert.equal(
    resume.summary,
    "Software Developer"
  );

  assert.equal(
    resume.education[0].institution,
    "ABC College"
  );

  assert.equal(
    resume.projects[0].description,
    "Developed a MERN app."
  );

  assert.deepEqual(resume.experience, []);

  assert.equal(resume.template, "classic");
});

// Test 5
test("removes duplicate skills", () => {
  const skills = normalizeStringArray([
    "React",
    " react ",
    "Node.js",
    "",
  ]);

  assert.deepEqual(skills, [
    "React",
    "Node.js",
  ]);
});

// Test 6
test("handles invalid URLs", () => {
  assert.equal(
    normalizeUrl("javascript:alert(1)"),
    ""
  );
});

// Test 7
test("detects empty resume", () => {
  const resume = createDefaultResume();

  assert.equal(
    hasResumeContent(resume),
    false
  );
});

// Test 8
test("detects resume with only skills", () => {
  const resume = createDefaultResume();

  resume.skills.technical.push("React");

  assert.equal(
    hasResumeContent(resume),
    true
  );
});

// Test 9
test("normalizes customization limits", () => {
  const resume = normalizeResume({
    customization: {
      fontSize: 100,
      pageMargin: 1,
    },
  });

  assert.equal(
    resume.customization.fontSize,
    13
  );

  assert.equal(
    resume.customization.pageMargin,
    8
  );
});

// Test 10
test("reorders array items", () => {
  const result = moveArrayItem(
    ["summary", "education", "experience"],
    2,
    1
  );

  assert.deepEqual(result, [
    "summary",
    "experience",
    "education",
  ]);
});

// Test 11
test("creates sample resume", () => {
  const resume = createSampleResume();

  assert.equal(
    hasResumeContent(resume),
    true
  );

  assert.ok(resume.projects.length > 0);
});

// Test 12
test("preserves IDs during normalization", () => {
  const original = createSampleResume();

  const normalized = normalizeResume(original);

  assert.equal(
    normalized.id,
    original.id
  );

  assert.equal(
    normalized.projects[0].id,
    original.projects[0].id
  );
});