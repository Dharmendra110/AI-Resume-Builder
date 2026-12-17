import test from "node:test";

import assert from "node:assert/strict";
import {
  matchesSkill,
  detectKeywordRepetition,
} from "../src/utils/ats/keywordUtils.js";
import { containsPhrase } from "../src/utils/ats/textUtils.js";

import {
  canonicalizeSkill,
  extractJobRequirements,
  matchKeywords,
} from "../src/utils/ats/keywordUtils.js";

import { calculateWeightedScore } from "../src/utils/ats/scoreUtils.js";

import { analyzeResumeATS } from "../src/services/ats/atsEngine.js";

function createResume() {
  return {
    resumeType: "fresher",

    personalInfo: {
      fullName: "Alex Morgan",
      jobTitle: "React Developer",
      email: "alex@example.com",
      phone: "+91 9876543210",
    },

    summary:
      "Computer Science graduate with practical experience building React applications.",

    education: [
      {
        institution: "Example College",
        degree: "B.Tech",
        fieldOfStudy: "Computer Science",
      },
    ],

    experience: [],

    projects: [
      {
        id: "project-1",

        title: "Task Manager",

        technologies: ["React.js", "NodeJS", "MongoDB"],

        description:
          "Developed a task management application using React and MongoDB.",
      },
    ],

    skills: {
      technical: ["ReactJS", "JavaScript", "Node.js"],

      soft: [],

      tools: ["Git"],
    },

    certifications: [],

    achievements: [],

    languages: [],

    template: "classic",

    customization: {
      fontFamily: "Arial",
      fontSize: 11,
      accentColor: "#111827",
      lineHeight: 1.4,
      sectionSpacing: 10,
      pageMargin: 12,
      pageSize: "A4",
    },

    sectionOrder: [
      "personalInfo",
      "summary",
      "education",
      "skills",
      "projects",
      "experience",
      "certifications",
      "achievements",
      "languages",
    ],

    hiddenSections: [],
  };
}

const jobDescription = `
Required:
React, JavaScript, Node.js

Preferred:
Docker, Git
`;

// =====================================
// TEXT AND ALIAS TESTS
// =====================================

test("Java does not match JavaScript", () => {
  assert.equal(containsPhrase("JavaScript developer", "Java"), false);
});

test("phrase matching ignores letter case", () => {
  assert.equal(containsPhrase("REACT developer", "React"), true);
});

test("C++ special characters are supported", () => {
  assert.equal(containsPhrase("Experience in C++", "C++"), true);
});

test("React aliases resolve to one skill", () => {
  assert.equal(canonicalizeSkill("React.js"), "React");

  assert.equal(canonicalizeSkill("ReactJS"), "React");
});

test("Node.js aliases match", () => {
  const result = matchKeywords("Built an application with NodeJS", ["Node.js"]);

  assert.equal(result.matched.length, 1);
});

test("duplicate aliases are counted once", () => {
  const result = matchKeywords("React developer", [
    "React",
    "ReactJS",
    "React.js",
  ]);

  assert.equal(result.total, 1);

  assert.equal(result.matched.length, 1);
});

// =====================================
// JOB REQUIREMENT TESTS
// =====================================

test("required and preferred skills are separated", () => {
  const requirements = extractJobRequirements(jobDescription);

  assert.ok(requirements.requiredSkills.includes("React"));

  assert.ok(requirements.preferredSkills.includes("Docker"));

  assert.equal(requirements.requiredSkills.includes("Docker"), false);
});

test("unspecified skills are not automatically required", () => {
  const result = extractJobRequirements("We are hiring a React developer");

  assert.equal(result.requiredSkills.length, 0);

  assert.ok(result.keywords.includes("React"));
});

test("manual empty required list is respected", () => {
  const result = extractJobRequirements(
    "Required: React",

    {
      requiredSkills: [],
    },
  );

  assert.equal(result.requiredSkills.length, 0);
});

// =====================================
// SCORING TESTS
// =====================================

test("weighted scoring ignores unavailable categories", () => {
  const result = calculateWeightedScore([
    {
      score: 80,
      weight: 20,
      applicable: true,
    },

    {
      score: null,
      weight: 25,
      applicable: false,
    },
  ]);

  assert.equal(result, 80);
});

test("identical input returns identical analysis", () => {
  const payload = {
    resume: createResume(),
    jobDescription,
    targetRole: "MERN Developer",
  };

  const first = analyzeResumeATS(payload);

  const second = analyzeResumeATS(payload);

  assert.deepEqual(first, second);
});

test("score remains within 0 to 100", () => {
  const result = analyzeResumeATS({
    resume: createResume(),
    jobDescription,
  });

  assert.ok(result.score >= 0 && result.score <= 100);
});

test("empty job description produces general mode", () => {
  const result = analyzeResumeATS({
    resume: createResume(),
  });

  assert.equal(result.mode, "general");

  assert.equal(
    result.categories.find((item) => item.id === "keywords").score,

    null,
  );
});

test("hidden skills and projects do not contribute", () => {
  const resume = createResume();

  resume.hiddenSections = ["skills", "projects", "summary"];

  resume.personalInfo.jobTitle = "";

  const result = analyzeResumeATS({
    resume,

    jobDescription: "Required: React",
  });

  const keywords = result.categories.find((item) => item.id === "keywords");

  assert.equal(keywords.score, 0);
});

test("repeated keywords do not increase match score", () => {
  const first = matchKeywords("React", ["React", "Docker"]);

  const second = matchKeywords("React ".repeat(100), ["React", "Docker"]);

  assert.deepEqual(first, second);
});

test("changed requirements create different comparison key", () => {
  const resume = createResume();

  const first = analyzeResumeATS({
    resume,
    jobDescription: "Required: React",
  });

  const second = analyzeResumeATS({
    resume,
    jobDescription: "Required: Docker",
  });

  assert.notEqual(first.comparisonKey, second.comparisonKey);
});

test("changed resume preserves comparable job configuration", () => {
  const resume = createResume();

  const first = analyzeResumeATS({
    resume,
    jobDescription,
  });

  resume.summary = "Updated professional summary.";

  const second = analyzeResumeATS({
    resume,
    jobDescription,
  });

  assert.equal(first.comparisonKey, second.comparisonKey);
});

test("analysis does not mutate resume data", () => {
  const resume = createResume();

  const original = structuredClone(resume);

  analyzeResumeATS({
    resume,
    jobDescription,
  });

  assert.deepEqual(resume, original);
});

test("React Native alone is not explicit React evidence", () => {
  assert.equal(
    matchesSkill("Developed a React Native mobile app", "React"),
    false,
  );
});

test("React remains matched when explicitly listed", () => {
  assert.equal(matchesSkill("React, React Native", "React"), true);
});

test("SQL does not match NoSQL", () => {
  assert.equal(containsPhrase("NoSQL database", "SQL"), false);
});

test("C does not match C++", () => {
  assert.equal(containsPhrase("C++ developer", "C"), false);
});

test("unknown keyword is handled safely", () => {
  assert.equal(matchesSkill("example text", "constructor"), false);
});

test("inherited keyword does not crash repetition detection", () => {
  assert.deepEqual(
    detectKeywordRepetition("example text", ["constructor"]),
    [],
  );
});

test("unknown keyword can still be matched", () => {
  assert.equal(
    matchesSkill("Experience with custom technology", "custom technology"),
    true,
  );
});
