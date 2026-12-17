import test from "node:test";

import assert from "node:assert/strict";

import {
  applyApprovedSuggestions,
} from "../src/utils/ai/applySuggestions.js";

const createResume = () => ({
  id: "resume-1",

  personalInfo: {
    fullName: "Example User",

    email: "example@example.com",
  },

  summary: "Original summary",

  experience: [
    {
      id: "exp-1",

      company: "Example Company",

      jobTitle: "Developer",

      startDate: "2026-01",

      endDate: "2026-04",

      description:
        "Original experience",
    },
  ],

  projects: [
    {
      id: "project-1",

      title: "Task Manager",

      description:
        "Original project",
    },
  ],

  template: "classic",

  customization: {
    fontSize: 10.5,
  },
});

const summarySuggestion = {
  id: "suggestion-1",

  section: "summary",

  itemId: "",

  field: "summary",

  originalText: "Original summary",

  suggestedText: "Improved summary",
};

const projectSuggestion = {
  id: "suggestion-2",

  section: "projects",

  itemId: "project-1",

  field: "description",

  originalText: "Original project",

  suggestedText: "Improved project",
};

test(
  "approved summary is applied",
  () => {
    const result =
      applyApprovedSuggestions(
        createResume(),

        [summarySuggestion],

        ["suggestion-1"]
      );

    assert.equal(
      result.resume.summary,
      "Improved summary"
    );
  }
);

test(
  "unapproved suggestion is ignored",
  () => {
    const result =
      applyApprovedSuggestions(
        createResume(),

        [summarySuggestion],

        []
      );

    assert.equal(
      result.resume.summary,
      "Original summary"
    );
  }
);

test(
  "only selected suggestions are applied",
  () => {
    const result =
      applyApprovedSuggestions(
        createResume(),

        [
          summarySuggestion,
          projectSuggestion,
        ],

        ["suggestion-2"]
      );

    assert.equal(
      result.resume.summary,
      "Original summary"
    );

    assert.equal(
      result.resume.projects[0].description,
      "Improved project"
    );
  }
);

test(
  "original resume is not mutated",
  () => {
    const resume =
      createResume();

    applyApprovedSuggestions(
      resume,

      [projectSuggestion],

      ["suggestion-2"]
    );

    assert.equal(
      resume.projects[0].description,
      "Original project"
    );
  }
);

test(
  "protected fields remain unchanged",
  () => {
    const original =
      createResume();

    const result =
      applyApprovedSuggestions(
        original,

        [projectSuggestion],

        ["suggestion-2"]
      );

    assert.deepEqual(
      result.resume.personalInfo,

      original.personalInfo
    );

    assert.equal(
      result.resume.projects[0].id,

      original.projects[0].id
    );

    assert.equal(
      result.resume.template,

      original.template
    );

    assert.deepEqual(
      result.resume.customization,

      original.customization
    );
  }
);

test(
  "stale suggestion is rejected",
  () => {
    const resume =
      createResume();

    resume.summary =
      "User changed summary";

    const result =
      applyApprovedSuggestions(
        resume,

        [summarySuggestion],

        ["suggestion-1"]
      );

    assert.equal(
      result.resume.summary,

      "User changed summary"
    );

    assert.equal(
      result.skipped.length,
      1
    );
  }
);

test(
  "malicious target fields are rejected",
  () => {
    const resume =
      createResume();

    const result =
      applyApprovedSuggestions(
        resume,

        [
          {
            id: "malicious",

            section: "personalInfo",

            field: "email",

            itemId: "",

            originalText:
              "example@example.com",

            suggestedText:
              "different@example.com",
          },
        ],

        ["malicious"]
      );

    assert.equal(
      result.resume.personalInfo.email,

      "example@example.com"
    );
  }
);

test(
  "oversized summary is rejected",
  () => {
    const result =
      applyApprovedSuggestions(
        createResume(),

        [
          {
            ...summarySuggestion,

            suggestedText:
              "a".repeat(601),
          },
        ],

        ["suggestion-1"]
      );

    assert.equal(
      result.applied.length,
      0
    );
  }
);