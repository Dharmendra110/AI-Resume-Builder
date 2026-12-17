import test from "node:test";

import assert from "node:assert/strict";

import {
  validateEmail,
  validatePhone,
  validateUrl,
  validateMonth,
  validateGrade,
  validateDateRange,
  validateField,
} from "../src/utils/formValidation.js";

test("valid email is accepted", () => {
  assert.equal(
    validateEmail("alex@example.com"),
    ""
  );
});

test("invalid email is rejected", () => {
  assert.notEqual(
    validateEmail("alex@"),
    ""
  );
});

test("international phone is accepted", () => {
  assert.equal(
    validatePhone("+91 9876543210"),
    ""
  );
});

test("short phone is rejected", () => {
  assert.notEqual(
    validatePhone("123"),
    ""
  );
});

test("GitHub URL without protocol is accepted", () => {
  assert.equal(
    validateUrl(
      "github.com/example",
      "github.com"
    ),
    ""
  );
});

test("incorrect GitHub hostname is rejected", () => {
  assert.notEqual(
    validateUrl(
      "https://fakegithub.com/example",
      "github.com"
    ),
    ""
  );
});

test("unsafe URL protocol is rejected", () => {
  assert.notEqual(
    validateUrl("javascript:alert(1)"),
    ""
  );
});

test("valid month is accepted", () => {
  assert.equal(
    validateMonth("2026-01"),
    ""
  );
});

test("invalid month is rejected", () => {
  assert.notEqual(
    validateMonth("2026-13"),
    ""
  );
});

test("valid CGPA is accepted", () => {
  assert.equal(
    validateGrade("7.56", "cgpa"),
    ""
  );
});

test("invalid percentage is rejected", () => {
  assert.notEqual(
    validateGrade("105", "percentage"),
    ""
  );
});

test("invalid date range is rejected", () => {
  const errors = validateDateRange(
    "2026-08",
    "2026-01"
  );

  assert.ok(errors.endDate);
});

test("current employment allows empty end date", () => {
  assert.deepEqual(
    validateDateRange(
      "2026-01",
      "",
      true
    ),
    {}
  );
});

test("required field rejects whitespace", () => {
  assert.notEqual(
    validateField("   ", {
      required: true,
    }),
    ""
  );
});

test("optional empty field is accepted", () => {
  assert.equal(
    validateField("", {
      type: "url",
    }),
    ""
  );
});