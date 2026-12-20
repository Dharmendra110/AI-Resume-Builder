import test from "node:test";
import assert from "node:assert/strict";
import { getPoolOptions } from "../src/config/poolOptions.js";
import { requestGroup, requestTiming } from "../src/middlewares/requestTiming.js";
import { getRuntimeSnapshot, startRuntimeMonitor, stopRuntimeMonitor } from "../src/performance/runtimeMonitor.js";
import { EventEmitter } from "node:events";

test("pool settings are bounded and reject invalid minimum", () => {
  assert.equal(getPoolOptions({}).maxPoolSize, 10);
  assert.equal(getPoolOptions({ MONGO_MAX_POOL_SIZE: "20" }).maxPoolSize, 20);
  assert.throws(() => getPoolOptions({ MONGO_MIN_POOL_SIZE: "11" }));
  assert.throws(() => getPoolOptions({ MONGO_MAX_POOL_SIZE: "NaN" }));
  assert.throws(() => getPoolOptions({ MONGO_WAIT_QUEUE_MS: "0" }));
});

test("timing counts one terminal event and never stores arbitrary paths", () => {
  assert.equal(requestGroup("/api/v1/resumes/private-id"), "resumes");
  assert.equal(requestGroup("/api/v1/unknown-email"), "other");
  const response = new EventEmitter();
  response.statusCode = 200;
  response.writableFinished = true;
  requestTiming({ path: "/api/v1/resumes/private-id" }, response, () => {});
  response.emit("finish");
  response.emit("close");
  const result = getRuntimeSnapshot();
  assert.equal(result.requests.resumes.count, 1);
  assert.equal(result.requests.resumes.histogram.reduce((a,b) => a+b, 0), 1);
  assert.ok(!JSON.stringify(result).includes("private-id"));
  const aborted = new EventEmitter();
  aborted.statusCode = 200;
  aborted.writableFinished = false;
  requestTiming({ path: "/api/v1/resumes/private-id" }, aborted, () => {});
  aborted.emit("close");
  assert.equal(getRuntimeSnapshot().requests.resumes.aborted, 1);
});

test("runtime monitoring lifecycle is idempotent", () => {
  startRuntimeMonitor();
  startRuntimeMonitor();
  stopRuntimeMonitor();
  stopRuntimeMonitor();
});

test("favorite CAS filters by owner, client ID and revision and increments only the version", async (t) => {
  const { default: Resume } = await import("../src/models/Resume.js");
  const { favoriteResumeService } = await import("../src/services/resumeService.js");
  const updated = { toJSON: () => ({ id: "client", revision: 3, isFavorite: true }) };
  const cas = t.mock.method(Resume, "findOneAndUpdate", async (filter, update, options) => {
    assert.deepEqual(filter, { userId: "owner", clientId: "client", __v: 2, isFavorite: { $ne: true } });
    assert.deepEqual(update, { $set: { isFavorite: true }, $inc: { __v: 1 } });
    assert.equal(options.runValidators, true);
    assert.equal(options.returnDocument, "after");
    return updated;
  });
  assert.equal((await favoriteResumeService("owner", "client", { revision: 2, isFavorite: true })).revision, 3);
  assert.equal(cas.mock.callCount(), 1);
});

test("favorite CAS miss distinguishes not found, conflict and unchanged", async (t) => {
  const { default: Resume } = await import("../src/models/Resume.js");
  const { favoriteResumeService } = await import("../src/services/resumeService.js");
  t.mock.method(Resume, "findOneAndUpdate", async () => null);
  let current = null;
  t.mock.method(Resume, "findOne", async () => current);
  const write = () => favoriteResumeService("owner", "client", { revision: 2, isFavorite: true });
  await assert.rejects(write(), (error) => error.statusCode === 404);
  current = { __v: 3, isFavorite: true };
  await assert.rejects(write(), (error) => error.statusCode === 409);
  current = { __v: 2, isFavorite: true, toJSON: () => ({ revision: 2, isFavorite: true }) };
  assert.deepEqual(await write(), { revision: 2, isFavorite: true });
});
