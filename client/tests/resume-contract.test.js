import test from "node:test";

import assert from "node:assert/strict";

import {
  createDefaultResume,
} from "../src/constants/defaultResume.js";

import {
  normalizeResume,
} from "../src/utils/normalizeResume.js";

import {
  FORM_LIMITS,
} from "../src/constants/formOptions.js";

import {
  getTemplatePatch,
} from "../src/utils/templateUtils.js";

test(
  "new resume is not a favorite by default",
  () => {
    const resume =
      createDefaultResume();

    assert.equal(
      resume.isFavorite,
      false
    );
  }
);

test(
  "normalization preserves favorite status",
  () => {
    const resume =
      createDefaultResume();

    resume.isFavorite = true;

    const result =
      normalizeResume(resume);

    assert.equal(
      result.isFavorite,
      true
    );

    assert.equal(
      result.id,
      resume.id
    );
  }
);

test(
  "frontend text limits match the backend contract",
  () => {
    assert.equal(
      FORM_LIMITS.summaryLength,
      600
    );

    assert.equal(
      FORM_LIMITS.descriptionLength,
      6000
    );

    assert.equal(
      FORM_LIMITS.urlLength,
      2048
    );

    assert.equal(
      FORM_LIMITS.skillLength,
      100
    );
  }
);

test(
  "template patch includes only design fields",
  () => {
    const resume =
      createDefaultResume();

    const patch =
      getTemplatePatch(
        resume,
        "modern",
        {
          useDefaultColor: true,
        }
      );

    assert.deepEqual(
      Object.keys(patch).sort(),

      [
        "customization",
        "template",
      ]
    );

    assert.equal(
      patch.template,
      "modern"
    );

    assert.equal(
      resume.template,
      "classic"
    );
  }
);

test(
  "normalization preserves long existing descriptions",
  () => {
    const resume =
      createDefaultResume();

    resume.projects = [
      {
        id: crypto.randomUUID(),

        title: "Example Project",

        description:
          "A".repeat(4000),
      },
    ];

    const result =
      normalizeResume(resume);

    assert.equal(
      result.projects[0]
        .description.length,

      4000
    );
  }
);