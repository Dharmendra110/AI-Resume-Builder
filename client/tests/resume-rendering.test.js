import test from "node:test";

import assert from "node:assert/strict";

import {
  createDefaultResume,
  createEducation,
} from "../src/constants/defaultResume.js";

import {
  formatResumeMonth,
  formatResumeDateRange,
  formatResumeGrade,
  getSafeResumeUrl,
  formatResumeBullets,
} from "../src/utils/resumeFormatting.js";

import {
  getVisibleSectionIds,
  getRenderableItems,
} from "../src/utils/resumeRendering.js";

import {
  estimatePageCount,
  paginateBlocks,
} from "../src/utils/pagination.js";

test("formats month correctly", () => {
  assert.equal(
    formatResumeMonth("2026-01"),
    "Jan 2026"
  );
});

test("invalid month returns empty text", () => {
  assert.equal(
    formatResumeMonth("2026-13"),
    ""
  );
});

test("current employment displays Present", () => {
  assert.equal(
    formatResumeDateRange(
      "2026-01",
      "",
      true
    ),
    "Jan 2026 – Present"
  );
});

test("CGPA is formatted correctly", () => {
  assert.equal(
    formatResumeGrade("7.56", "cgpa"),
    "CGPA: 7.56/10"
  );
});

test("percentage does not duplicate symbol", () => {
  assert.equal(
    formatResumeGrade(
      "75.8%",
      "percentage"
    ),
    "75.8%"
  );
});

test("unsafe URL is rejected", () => {
  assert.equal(
    getSafeResumeUrl(
      "javascript:alert(1)"
    ),
    ""
  );
});

test("safe GitHub URL is accepted", () => {
  assert.equal(
    getSafeResumeUrl(
      "github.com/example",
      "github.com"
    ),
    "https://github.com/example"
  );
});

test("invalid GitHub hostname is rejected", () => {
  assert.equal(
    getSafeResumeUrl(
      "https://fakegithub.com/example",
      "github.com"
    ),
    ""
  );
});

test("description becomes clean bullet points", () => {
  assert.deepEqual(
    formatResumeBullets(
      "- Built components\n- Integrated APIs"
    ),
    [
      "Built components",
      "Integrated APIs",
    ]
  );
});

test("empty resume has no visible sections", () => {
  const resume =
    createDefaultResume();

  assert.deepEqual(
    getVisibleSectionIds(resume),
    []
  );
});

test("partial personal info is rendered", () => {
  const resume =
    createDefaultResume();

  resume.personalInfo.fullName =
    "Alex Morgan";

  assert.deepEqual(
    getVisibleSectionIds(resume),
    ["personalInfo"]
  );
});

test("empty education entries are excluded", () => {
  const resume =
    createDefaultResume();

  resume.education = [
    createEducation(),
  ];

  assert.equal(
    getRenderableItems(
      resume,
      "education"
    ).length,
    0
  );
});

test("hidden sections are excluded", () => {
  const resume =
    createDefaultResume();

  resume.summary =
    "Professional developer.";

  resume.hiddenSections = [
    "summary",
  ];

  assert.equal(
    getVisibleSectionIds(resume)
      .includes("summary"),
    false
  );
});

test("custom section order is preserved", () => {
  const resume =
    createDefaultResume();

  resume.summary =
    "Software developer.";

  resume.skills.technical = [
    "JavaScript",
  ];

  resume.sectionOrder = [
    "personalInfo",
    "skills",
    "summary",
  ];

  assert.deepEqual(
    getVisibleSectionIds(resume),
    [
      "skills",
      "summary",
    ]
  );
});

test("short resume estimates one page", () => {
  assert.equal(
    estimatePageCount({
      contentHeight: 500,
      pageMargin: 12,
    }),
    1
  );
});

test("long resume estimates multiple pages", () => {
  assert.equal(
    estimatePageCount({
      contentHeight: 1800,
      pageMargin: 12,
    }),
    2
  );
});

test("blocks move to next page", () => {
  const blocks = [
    { id: "a", height: 400 },
    { id: "b", height: 500 },
    { id: "c", height: 300 },
  ];

  const pages = paginateBlocks(
    blocks,
    1000
  );

  assert.equal(
    pages.length,
    2
  );

  assert.deepEqual(
    pages[0].map(
      (block) => block.id
    ),
    ["a", "b"]
  );
});

test("oversized blocks are preserved", () => {
  const pages = paginateBlocks(
    [
      {
        id: "long-experience",
        height: 1500,
      },
    ],
    1000
  );

  assert.equal(
    pages[0][0].oversized,
    true
  );

  assert.equal(
    pages[0][0].height,
    1500
  );
});