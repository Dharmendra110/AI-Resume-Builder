import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

Object.assign(process.env, {
  NODE_ENV: "test",
  MONGODB_URI: "mongodb://127.0.0.1:27017/resume_unused",
  JWT_ACCESS_SECRET: "a".repeat(64), JWT_REFRESH_SECRET: "b".repeat(64),
  AI_ENABLED: "false",
  CLIENT_ORIGINS: "http://127.0.0.1:4173",
  COOKIE_SECURE: "false", COOKIE_SAME_SITE: "lax", TRUST_PROXY_HOPS: "0",
  RATE_LIMIT_MAX: "1",
});

const { default: app } = await import("../src/app.js");

test("hosting probes bypass API limiter; private and rate-limit errors remain no-store", async () => {
  const first = await request(app).get("/api/v1/resumes");
  assert.equal(first.status, 401);
  assert.match(first.headers["cache-control"], /no-store/);
  assert.match(first.headers["vercel-cdn-cache-control"], /no-store/);
  const throttled = await request(app).get("/api/v1/resumes");
  assert.equal(throttled.status, 429);
  assert.match(throttled.headers["cache-control"], /no-store/);
  for (let i = 0; i < 3; i++) {
    const live = await request(app).get("/health/live");
    assert.equal(live.status, 200);
    assert.equal(live.body.status, "alive");
    const ready = await request(app).get("/health/ready");
    assert.equal(ready.status, 503); // DB intentionally disconnected
    assert.match(ready.headers["cache-control"], /no-store/);
  }
});
