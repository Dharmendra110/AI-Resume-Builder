import test from "node:test";

import assert from "node:assert/strict";

import {
  canonicalizeSkill,
  matchesSkill,
  extractJobRequirements,
} from "../src/utils/ats/keywordUtils.js";

import { analyzeSkills } from "../src/services/ats/analyzers/skillsAnalyzer.js";

import { analyzeResumeATS } from "../src/services/ats/atsEngine.js";

test("Node.js aliases use one canonical name", () => {
  assert.equal(
    canonicalizeSkill("NodeJS"),

    canonicalizeSkill("Node.js"),
  );
});

test("React Native is not React web evidence", () => {
  assert.equal(matchesSkill("React Native project", "React"), false);
});

test("JavaScript does not match Java", () => {
  assert.equal(matchesSkill("JavaScript developer", "Java"), false);
});

test("C++ and C# remain distinct", () => {
  assert.equal(
    matchesSkill("C++", "C#"),

    false,
  );

  assert.equal(
    matchesSkill("C++", "C++"),

    true,
  );
});

test("required and preferred skills remain separate", () => {
  const requirements = extractJobRequirements(`
        Required Skills:
        React, Node.js

        Preferred Skills:
        Docker, AWS
      `);

  assert.deepEqual(requirements.requiredSkills, ["React", "Node.js"]);

  assert.deepEqual(requirements.preferredSkills, ["Docker", "AWS"]);
});

test("explicit user requirements override detected required skills", () => {
  const result = extractJobRequirements(
    "Required Skills: React, Docker",

    {
      requiredSkills: ["Node.js"],
    },
  );

  assert.deepEqual(
    result.requiredSkills,

    ["Node.js"],
  );
});

test("target job title cannot establish technical skill evidence", () => {
  const result = analyzeSkills(
    {
      personalInfo: {
        jobTitle: "AWS Developer",
      },

      skills: {
        technical: ["React"],
      },
    },

    {
      requiredSkills: ["AWS"],

      preferredSkills: [],
    },
  );

  assert.equal(result.score, 0);
});

test("explicit project technology contributes skill evidence", () => {
  const result = analyzeSkills(
    {
      projects: [
        {
          technologies: ["Docker"],
        },
      ],
    },

    {
      requiredSkills: ["Docker"],

      preferredSkills: [],
    },
  );

  assert.equal(result.score, 100);
});

test("repeated analysis is deterministic", () => {
  const input = {
    resume: {
      resumeType: "fresher",

      personalInfo: {
        fullName: "Example Candidate",
      },

      skills: {
        technical: ["React"],
        soft: [],
        tools: [],
      },

      education: [],
      projects: [],
      experience: [],
      certifications: [],
      achievements: [],
      languages: [],

      hiddenSections: [],

      customization: {
        fontSize: 10.5,
        lineHeight: 1.4,
        pageMargin: 12,
      },

      template: "classic",
    },

    jobDescription: "Required Skills: React, Node.js",
  };

  assert.deepEqual(
    analyzeResumeATS(input),

    analyzeResumeATS(input),
  );
});

test("framework suffixes do not match JavaScript", () => {
  const frameworks = ["Node.js", "React.js", "Next.js", "Express.js"];

  for (const framework of frameworks) {
    assert.equal(
      matchesSkill(framework, "JavaScript"),
      false,
      `${framework} must not imply JavaScript`,
    );
  }
});

test("explicit JavaScript evidence remains valid", () => {
  assert.equal(matchesSkill("Node.js, JavaScript", "JavaScript"), true);

  assert.equal(matchesSkill("Node.js, JS", "JavaScript"), true);

  assert.equal(matchesSkill("Node.js", "Node.js"), true);
});
