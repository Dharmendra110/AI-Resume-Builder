import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

// ====================================
// TEST-SPECIFIC CONFIGURATION
// ====================================

process.env.NODE_ENV = "test";

process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/ai-resume-builder-test";

process.env.CLIENT_ORIGINS = "http://localhost:5173";

// AI configuration
process.env.AI_ENABLED = "false";
process.env.GEMINI_API_KEY = "";

// Rate limiter configuration
process.env.RATE_LIMIT_MAX = "1000";
process.env.AI_RATE_LIMIT_MAX = "1000";
process.env.ATS_RATE_LIMIT_MAX = "1000";
process.env.AUTH_RATE_LIMIT_MAX = "1000";

// Proxy configuration
process.env.TRUST_PROXY_HOPS = "0";

// Authentication configuration
process.env.JWT_ACCESS_SECRET = "a".repeat(64);
process.env.JWT_REFRESH_SECRET = "b".repeat(64);

// Cookie configuration
process.env.COOKIE_SECURE = "false";
process.env.COOKIE_SAME_SITE = "lax";

// ====================================
// DYNAMIC IMPORTS
// ====================================

// Import only after all environment variables
// have been configured.

const { requireAIEnabled } = await import("../src/routes/aiRoutes.js");

const { default: app } = await import("../src/app.js");

const { default: ApiError } = await import("../src/utils/ApiError.js");

const { default: ApiResponse } = await import("../src/utils/ApiResponse.js");

const { improveTextSchema } = await import("../src/validators/aiValidator.js");

// ====================================
// TEST HEADERS
// ====================================

const TEST_HEADERS = {
  Origin: "http://localhost:5173",
  "X-CSRF-Token": "resume-app",
  "Content-Type": "application/json",
};

// 1

test("health endpoint returns 200", async () => {
  const response = await request(app).get("/api/v1/health");

  assert.equal(response.status, 200);

  assert.equal(response.body.success, true);

  assert.equal(response.body.data.status, "alive");
});

// 2

test("root endpoint works", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
});

// 3

test("unknown route returns standardized 404", async () => {
  const response = await request(app).get("/api/v1/unknown");

  assert.equal(response.status, 404);

  assert.equal(response.body.code, "ROUTE_NOT_FOUND");

  assert.equal(response.body.success, false);
});

// 4

test("request ID is present in response headers", async () => {
  const response = await request(app).get("/api/v1/health");

  assert.ok(response.headers["x-request-id"]);
});

// 5

test("server fingerprint header is removed", async () => {
  const response = await request(app).get("/api/v1/health");

  assert.equal(response.headers["x-powered-by"], undefined);
});

// 6

test("helmet security headers are present", async () => {
  const response = await request(app).get("/api/v1/health");

  assert.equal(response.headers["x-content-type-options"], "nosniff");
});

// 7

test("allowed CORS origin is accepted", async () => {
  const response = await request(app)
    .get("/api/v1/health")
    .set("Origin", "http://localhost:5173");

  assert.equal(response.status, 200);

  assert.equal(
    response.headers["access-control-allow-origin"],
    "http://localhost:5173",
  );
});

// 8

test("unauthorized CORS origin is rejected", async () => {
  const response = await request(app)
    .get("/api/v1/health")
    .set("Origin", "https://unauthorized-example.com");

  assert.equal(response.status, 403);

  assert.equal(response.body.code, "CORS_NOT_ALLOWED");
});

// 9

test("AI endpoint requires authentication", async () => {
  const response = await request(app)
    .post("/api/v1/ai/improve-text")
    .set(TEST_HEADERS)
    .send({
      section: "projects",
      text: "Developed a React application.",
      resumeType: "fresher",
    });

  assert.equal(response.status, 401);

  assert.equal(response.body.code, "AUTH_REQUIRED");
});

// 10

test("legacy AI route requires authentication", async () => {
  const response = await request(app)
    .post("/analyze")
    .set(TEST_HEADERS)
    .send({});

  assert.equal(response.status, 401);

  assert.equal(response.body.code, "AUTH_REQUIRED");
});

// 11

test("invalid JSON returns 400", async () => {
  const response = await request(app)
    .post("/api/v1/ai/analyze")
    .set(TEST_HEADERS)
    .send('{"invalid":');

  assert.equal(response.status, 400);

  assert.equal(response.body.code, "INVALID_JSON");
});

// 12

test("oversized body returns 413", async () => {
  const response = await request(app)
    .post("/api/v1/ai/analyze")
    .set(TEST_HEADERS)
    .send({
      text: "a".repeat(1200 * 1024),
    });

  assert.equal(response.status, 413);

  assert.equal(response.body.code, "PAYLOAD_TOO_LARGE");
});

// 13

test("readiness returns 503 without database connection", async () => {
  const response = await request(app).get("/api/v1/ready");

  assert.equal(response.status, 503);

  assert.equal(response.body.code, "SERVICE_NOT_READY");
});

// 14

test("ApiError preserves status and code", () => {
  const error = new ApiError(404, "Resume not found", [], "RESUME_NOT_FOUND");

  assert.equal(error.statusCode, 404);

  assert.equal(error.code, "RESUME_NOT_FOUND");

  assert.equal(error.success, false);
});

// 15

test("ApiResponse creates a success envelope", () => {
  const response = new ApiResponse(200, { id: "123" }, "Success");

  assert.equal(response.success, true);

  assert.equal(response.data.id, "123");
});

// 16

test("valid AI improvement payload passes validation", () => {
  const result = improveTextSchema.safeParse({
    section: "projects",

    text: "Developed a React application.",

    resumeType: "fresher",
  });

  assert.equal(result.success, true);
});

// 17

test("short AI input is rejected", () => {
  const result = improveTextSchema.safeParse({
    section: "projects",

    text: "Hi",

    resumeType: "fresher",
  });

  assert.equal(result.success, false);
});

// 18

test("unknown AI section is rejected", () => {
  const result = improveTextSchema.safeParse({
    section: "unknown",

    text: "Developed a React application.",

    resumeType: "fresher",
  });

  assert.equal(result.success, false);
});

// 19

test("missing CSRF headers returns 403", async () => {
  const response = await request(app).post("/api/v1/ai/analyze").send({});

  assert.equal(response.status, 403);

  assert.equal(response.body.code, "CSRF_REJECTED");
});

// 20

test("invalid CSRF token returns 403", async () => {
  const response = await request(app)
    .post("/api/v1/ai/analyze")
    .set("Origin", "http://localhost:5173")
    .set("X-CSRF-Token", "invalid-token")
    .send({});

  assert.equal(response.status, 403);

  assert.equal(response.body.code, "CSRF_REJECTED");
});

// 21

test("missing request origin returns 403", async () => {
  const response = await request(app)
    .post("/api/v1/ai/analyze")
    .set("X-CSRF-Token", "resume-app")
    .send({});

  assert.equal(response.status, 403);

  assert.equal(response.body.code, "CSRF_REJECTED");
});

// 22

test("disabled AI middleware returns 503", () => {
  let capturedError = null;

  requireAIEnabled({}, {}, (error) => {
    capturedError = error;
  });

  assert.ok(capturedError instanceof ApiError);

  assert.equal(capturedError.statusCode, 503);

  assert.equal(capturedError.code, "AI_UNAVAILABLE");
});
