import test from "node:test";

import assert from "node:assert/strict";

import {
  getScorePresentation,
  parseSkillInput,
  canCompareAnalyses,
  formatScoreDifference,
} from "../src/utils/atsUtils.js";

test(
  "duplicate skills are removed",
  () => {
    assert.deepEqual(
      parseSkillInput(
        "React, react, Node.js, MongoDB"
      ),

      [
        "React",
        "Node.js",
        "MongoDB",
      ]
    );
  }
);

test(
  "empty skill input returns empty array",
  () => {
    assert.deepEqual(
      parseSkillInput(""),
      []
    );
  }
);

test(
  "high score returns excellent label",
  () => {
    assert.equal(
      getScorePresentation(95).label,

      "Excellent compatibility"
    );
  }
);

test(
  "positive score difference is formatted",
  () => {
    assert.equal(
      formatScoreDifference(14),
      "+14"
    );
  }
);

test(
  "unavailable comparison is formatted",
  () => {
    assert.equal(
      formatScoreDifference(null),
      "N/A"
    );
  }
);

const previous = {
  id: "analysis-1",

  resumeClientId: "resume-1",

  comparisonKey: "same-job",

  engineVersion: "1.0.0",

  createdAt:
    "2026-01-01T10:00:00.000Z",
};

const current = {
  ...previous,

  id: "analysis-2",

  createdAt:
    "2026-01-02T10:00:00.000Z",
};

test(
  "compatible analyses can be compared",
  () => {
    assert.equal(
      canCompareAnalyses(
        previous,
        current
      ),

      true
    );
  }
);

test(
  "different jobs cannot be compared",
  () => {
    assert.equal(
      canCompareAnalyses(
        previous,

        {
          ...current,

          comparisonKey:
            "different-job",
        }
      ),

      false
    );
  }
);

test(
  "different engine versions cannot be compared",
  () => {
    assert.equal(
      canCompareAnalyses(
        previous,

        {
          ...current,

          engineVersion: "2.0.0",
        }
      ),

      false
    );
  }
);