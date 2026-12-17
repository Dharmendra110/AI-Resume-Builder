import test from "node:test";

import assert from "node:assert/strict";

import {
  filterSkillSuggestions,

  validateTailoringSuggestions,
} from "../src/utils/ai/validateSuggestions.js";

function skillSuggestion(skill) {
  return {
    skill,

    category: "technical",

    status: "supported",

    evidence: "AI-stated evidence",

    reason: "Relevant technical skill",
  };
}

const resume = {
  personalInfo: {
    jobTitle: "AWS Developer",
  },

  summary: "",

  skills: {
    technical: ["React"],

    soft: [],

    tools: [],
  },

  projects: [
    {
      id: "project-1",

      title: "Resume Builder",

      technologies: ["Node.js", "Docker"],

      description:
        "Built a resume builder using Docker.",
    },
  ],

  experience: [],

  education: [],

  achievements: [],

  hiddenSections: [],
};

test(
  "existing skill aliases are removed",
  () => {
    const result =
      filterSkillSuggestions(
        [skillSuggestion("ReactJS")],

        resume
      );

    assert.equal(result.length, 0);
  }
);

test(
  "explicit project evidence supports skill suggestion",
  () => {
    const result =
      filterSkillSuggestions(
        [skillSuggestion("Docker")],

        resume
      );

    assert.equal(
      result[0].status,
      "supported"
    );
  }
);

test(
  "unsupported AI claims become learning recommendations",
  () => {
    const result =
      filterSkillSuggestions(
        [skillSuggestion("Kubernetes")],

        resume
      );

    assert.equal(
      result[0].status,
      "learning_recommendation"
    );

    assert.equal(
      result[0].evidence,
      ""
    );
  }
);

test(
  "desired job title is not skill evidence",
  () => {
    const result =
      filterSkillSuggestions(
        [skillSuggestion("AWS")],

        resume
      );

    assert.equal(
      result[0].status,
      "learning_recommendation"
    );
  }
);

test(
  "duplicate skill aliases are removed",
  () => {
    const result =
      filterSkillSuggestions(
        [
          skillSuggestion("Node.js"),

          skillSuggestion("NodeJS"),
        ],

        resume
      );

    assert.equal(result.length, 1);
  }
);

test(
  "hidden section tailoring suggestions are rejected",
  () => {
    const result =
      validateTailoringSuggestions(
        [
          {
            section: "projects",

            itemId: "project-1",

            field: "description",

            suggestedText:
              "Developed a resume builder.",

            reason: "More concise",

            evidence: "",
          },
        ],

        {
          ...resume,

          hiddenSections: ["projects"],
        }
      );

    assert.equal(result.length, 0);
  }
);