import test from "node:test";
import assert from "node:assert/strict";
import { analyzeExternalDocument } from "../src/services/ats/externalDocumentAnalyzer.js";
import { externalDocumentSchema } from "../src/validators/atsValidator.js";
import { getDefaultSectionOrder } from "../src/constants/resume.js";

const text =
  "Candidate\ncandidate@example.com\n+91 9876543210\nTechnical Skills\nReact.js Node.js\nProjects\nEducation\n" +
  "Built a responsive application. ".repeat(30);
test("document score is deterministic, bounded and matches skill aliases", () => {
  const input = { text, jobDescription: "React and Python" };
  const result = analyzeExternalDocument(input);
  assert.deepEqual(result, analyzeExternalDocument(input));
  assert.equal(result.structureScore, 100);
  assert.equal(result.keywordScore, 50);
  assert.equal(result.score, 80);
  assert.ok(result.keywords.missing.includes("Python"));
  assert.equal(analyzeExternalDocument({ text }).score, 100);
  assert.equal(analyzeExternalDocument({ text }).keywordScore, null);
});
test("document validation bounds text and rejects unrelated fields", () => {
  assert.equal(externalDocumentSchema.safeParse({ text }).success, true);
  assert.equal(
    externalDocumentSchema.safeParse({ text: "x".repeat(40001) }).success,
    false,
  );
  assert.equal(
    externalDocumentSchema.safeParse({ text: "123".repeat(15) }).success,
    false,
  );
  assert.equal(
    externalDocumentSchema.safeParse({ text, includeAI: true }).success,
    false,
  );
});
test("professional order has all nine unique sections and prioritizes experience or skills", () => {
  for (const type of ["fresher", "experienced"]) {
    const order = getDefaultSectionOrder(type);
    assert.equal(new Set(order).size, 9);
    assert.deepEqual(order.slice(0, 3), [
      "personalInfo",
      "summary",
      type === "fresher" ? "skills" : "experience",
    ]);
  }
});
