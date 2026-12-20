import { createServer } from "vite";
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
let browser;

try {
  await server.listen();
  const address = server.httpServer.address();
  browser = await chromium.launch({
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`http://127.0.0.1:${address.port}/tests/fixtures/paginationBenchmark.html`);
  await page.waitForFunction(() => typeof globalThis.runPaginationBenchmark === "function");

  const results = [];
  for (const template of ["classic", "modern", "minimal", "developer", "fresher", "executive"]) {
    for (const long of [false, true]) {
      const row = await page.evaluate((config) => globalThis.runPaginationBenchmark(config), { template, long });
      assert.ok(row.pageCount >= (long ? 2 : 1));
      results.push(row);
      console.log(row);
    }
  }

  console.table(results);
  await mkdir("test-results", { recursive: true });
  await writeFile("test-results/pagination-timing.json", JSON.stringify({
    browserVersion: browser.version(), timestamp: new Date().toISOString(), results,
  }, null, 2));
} finally {
  await browser?.close();
  await server.close();
}
