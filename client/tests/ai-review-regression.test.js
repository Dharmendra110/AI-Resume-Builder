import test from "node:test";

import assert from "node:assert/strict";

import {
  applyApprovedSuggestions,
} from "../src/utils/ai/applySuggestions.js";

import {
  getSuggestionWarnings,
} from "../src/utils/ai/suggestionWarnings.js";

const resume = {
  id: "resume-1",

  summary: "Original summary",

  personalInfo: {
    fullName: "Example Candidate",
    email: "example@example.com",
  },

  template: "classic",

  projects: [
    {
      id: "project-1",

      title: "Resume Builder",

      description:
        "Built a React application.",
    },
  ],
};

const summarySuggestion = {
  id: "suggestion-1",

  section: "summary",

  itemId: "",

  field: "summary",

  originalText: "Original summary",

  suggestedText: "Updated summary",
};

test(
  "approved suggestion updates its target",
  () => {
    const result =
      applyApprovedSuggestions(
        resume,

        [summarySuggestion],

        ["suggestion-1"]
      );

    assert.equal(
      result.resume.summary,

      "Updated summary"
    );

    assert.equal(
      resume.summary,

      "Original summary"
    );
  }
);

test(
  "unapproved suggestions do not change resume",
  () => {
    const result =
      applyApprovedSuggestions(
        resume,

        [summarySuggestion],

        []
      );

    assert.deepEqual(
      result.resume,

      resume
    );
  }
);

test(
  "outdated suggestion cannot overwrite newer text",
  () => {
    const result =
      applyApprovedSuggestions(
        {
          ...resume,

          summary: "User edited summary",
        },

        [summarySuggestion],

        ["suggestion-1"]
      );

    assert.equal(
      result.resume.summary,

      "User edited summary"
    );

    assert.equal(
      result.skipped.length,
      1
    );
  }
);

test(
  "protected personal fields cannot be changed",
  () => {
    const result =
      applyApprovedSuggestions(
        resume,

        [
          {
            id: "unsafe",

            section: "personalInfo",

            field: "email",

            originalText:
              "example@example.com",

            suggestedText:
              "different@example.com",
          },
        ],

        ["unsafe"]
      );

    assert.equal(
      result.resume.personalInfo.email,

      "example@example.com"
    );
  }
);

test(
  "template remains unchanged",
  () => {
    const result =
      applyApprovedSuggestions(
        resume,

        [summarySuggestion],

        ["suggestion-1"]
      );

    assert.equal(
      result.resume.template,

      "classic"
    );
  }
);

test(
  "new numeric claims receive a warning",
  () => {
    const warnings =
      getSuggestionWarnings({
        originalText:
          "Built a React application.",

        suggestedText:
          "Improved performance by 40%.",
      });

    assert.equal(
      warnings[0].code,

      "NEW_NUMERIC_CLAIMS"
    );
  }
);

test(
  "existing numeric claims do not create warning",
  () => {
    const warnings =
      getSuggestionWarnings({
        originalText:
          "Developed 5 components.",

        suggestedText:
          "Implemented 5 reusable components.",
      });

    assert.equal(
      warnings.length,
      0
    );
  }
);