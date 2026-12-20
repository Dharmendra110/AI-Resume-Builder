import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import Resume from "../models/Resume.js";

const dbName = `perf_${randomUUID().replaceAll("-", "")}`;
let mongo;

function stages(value, result = new Set()) {
  if (value && typeof value === "object") {
    if (typeof value.stage === "string") result.add(value.stage);
    for (const child of Object.values(value)) stages(child, result);
  }
  return [...result];
}

async function explain(label, filter, sort, hint) {
  const result = await Resume.find(filter).sort(sort).limit(12)
    .hint(hint).lean().explain("executionStats");
  const stats = result.executionStats;
  return {
    query: label, index: hint,
    returned: stats.nReturned,
    keysExamined: stats.totalKeysExamined,
    docsExamined: stats.totalDocsExamined,
    executionMs: stats.executionTimeMillis,
    stages: stages(result.queryPlanner.winningPlan).join(","),
  };
}

try {
  // Always a newly generated memory-server DB. Ignore .env and MONGODB_URI.
  mongo = await MongoMemoryServer.create({ instance: { dbName } });
  await mongoose.connect(mongo.getUri(), { dbName, autoIndex: false });
  await Resume.createIndexes();
  const owners = Array.from({ length: 10 }, () => new mongoose.Types.ObjectId());
  for (const owner of owners) {
    await Resume.insertMany(Array.from({ length: 300 }, (_, i) => ({
      userId: owner, clientId: randomUUID(), title: `Synthetic Resume ${i}`,
      resumeType: i % 2 ? "fresher" : "experienced",
      isFavorite: i % 5 === 0,
      updatedAt: new Date(1700000000000 + Math.floor(i / 5) * 1000),
    })));
  }
  const userId = owners[0];
  const recent = { updatedAt: -1, _id: -1 };
  const title = { title: 1, _id: 1 };
  const cases = [
    ["recent", { userId }, recent, "user_recent_resumes", "user_recent_stable_v2"],
    ["favorite", { userId, isFavorite: true }, recent, "user_favorite_resumes", "user_favorite_stable_v2"],
    ["type", { userId, resumeType: "fresher" }, recent, "user_recent_resumes", "user_type_stable_v2"],
    ["title", { userId }, title, "user_recent_resumes", "user_title_stable_v2"],
  ];
  const rows = [];
  for (const [label, filter, sort, baseline, optimized] of cases) {
    rows.push(await explain(label + ": baseline", filter, sort, baseline));
    rows.push(await explain(label + ": optimized", filter, sort, optimized));
    // Unhinted planner is the actual production path.
    const start = performance.now();
    const actual = await Resume.find(filter).sort(sort).limit(12).lean().explain("executionStats");
    rows.push({
      query: label + ": planner", index: "automatic",
      returned: actual.executionStats.nReturned,
      keysExamined: actual.executionStats.totalKeysExamined,
      docsExamined: actual.executionStats.totalDocsExamined,
      executionMs: actual.executionStats.executionTimeMillis,
      stages: stages(actual.queryPlanner.winningPlan).join(","),
      wallMs: +(performance.now() - start).toFixed(2),
    });
  }
  console.table(rows);
  console.log("Hinted comparisons are diagnostic; application queries remain unhinted.");
} catch (error) {
  console.error("Database benchmark failed:", error.message);
  process.exitCode = 1;
} finally {
  try { await mongoose.disconnect(); } finally { await mongo?.stop(); }
}
