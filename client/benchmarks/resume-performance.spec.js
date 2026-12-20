/* global process, performance, window, console */

import { test, expect } from "@playwright/test";

import { writeFile } from "node:fs/promises";

import {
  createPrintResume,
  registerAndCreate,
  openReadyResume,
} from "../e2e/helpers/resumeFixture.js";

const scenarios = [
  {
    name: "short-resume",
    long: false,
  },

  {
    name: "long-resume",
    long: true,
  },
];

for (const scenario of scenarios) {
  for (let run = 1; run <= 3; run++) {
    test(`${scenario.name} benchmark run ${run}`, async ({
      page,
    }, testInfo) => {
      // Never run this benchmark against
      // a real production database.

      expect(process.env.E2E_ISOLATED).toBe("true");

      // ==================================
      // CREATE TEST RESUME
      // ==================================

      const original = createPrintResume({
        template: "classic",

        long: scenario.long,
      });

      const { resume, cleanup } = await registerAndCreate(page, original);

      try {
        // ==================================
        // INITIAL BUILDER LOAD
        // ==================================

        const loadStartedAt = performance.now();

        const root = await openReadyResume(page, resume);

        const builderReadyMs = performance.now() - loadStartedAt;

        const initialReport = await page.evaluate(() => {
          return window.__RESUME_PERF__?.report() ?? null;
        });

        expect(initialReport?.enabled).toBe(true);

        // ==================================
        // WAIT FOR EDITOR
        // ==================================

        const input = page.locator('input[name="fullName"]');

        await expect(input).toBeVisible();

        await expect(
          page.getByText("Saved to cloud", { exact: true }),
        ).toBeVisible();

        const initialName = await input.inputValue();

        const suffix = " Performance Test";

        const finalName = initialName + suffix;

        // Clear startup measurements.

        await page.evaluate(() => {
          window.__RESUME_PERF__.reset();
        });

        // ==================================
        // SIMULATE USER TYPING
        // ==================================

        const typingStartedAt = performance.now();

        await input.focus();

        await input.press("End");

        await input.pressSequentially(
          suffix,

          {
            delay: 40,
          },
        );

        const typingFinishedAt = performance.now();

        await expect(input).toHaveValue(finalName);

        // ==================================
        // WAIT FOR UPDATED LIVE PREVIEW
        // ==================================

        await expect(root).toContainText(finalName);

        await expect(root).toHaveAttribute("data-pagination-status", "ready");

        const previewReadyMs = performance.now() - typingFinishedAt;

        // ==================================
        // WAIT FOR CLOUD AUTOSAVE
        // ==================================

        await expect(
          page.getByText(
            "Saved to cloud",

            {
              exact: true,
            },
          ),
        ).toBeVisible({
          timeout: 15000,
        });

        await expect
          .poll(
            async () => {
              return page.evaluate(() => {
                const report = window.__RESUME_PERF__?.report();

                return (
                  report?.samples.filter(
                    (item) =>
                      item.name === "autosave:request" &&
                      item.details?.outcome === "success",
                  ).length ?? 0
                );
              });
            },
            {
              timeout: 15000,
              message: "Waiting for successful autosave measurement",
            },
          )
          .toBeGreaterThan(0);

        const autosaveReadyMs = performance.now() - typingFinishedAt;

        // ==================================
        // COLLECT PERFORMANCE METRICS
        // ==================================

        const report = await page.evaluate(() => {
          return window.__RESUME_PERF__.report();
        });

        expect(report.droppedSamples).toBe(0);

        const paginationSamples = report.samples.filter(
          (item) => item.name === "pagination:dom",
        );

        const saveRequests = report.samples.filter(
          (item) => item.name === "autosave:request",
        );

        const successfulSaves = saveRequests.filter(
          (item) => item.details.outcome === "success",
        );

        console.log("========== AUTOSAVE DEBUG ==========");

        console.log("Total samples:", report.samples.length);

        console.log("Save requests:", saveRequests.length);

        console.log("Successful saves:", successfulSaves.length);

        console.log(
          "Save request details:",
          JSON.stringify(saveRequests, null, 2),
        );

        console.log("Available sample names:", [
          ...new Set(report.samples.map((item) => item.name)),
        ]);

        console.log("====================================");

        const longTasks = report.samples.filter(
          (item) => item.name === "browser:long-task",
        );

        expect(paginationSamples.length).toBeGreaterThan(0);

        expect(successfulSaves.length).toBeGreaterThan(0);

        const pageCount = Number(await root.getAttribute("data-page-count"));

        expect(pageCount).toBeGreaterThan(0);

        // ==================================
        // BASELINE RESULT
        // ==================================

        const result = {
          scenario: scenario.name,

          run,

          template: "classic",

          pageCount,

          typedCharacters: suffix.length,

          builderReadyMs: Number(builderReadyMs.toFixed(2)),

          typingDurationMs: Number(
            (typingFinishedAt - typingStartedAt).toFixed(2),
          ),

          previewReadyMs: Number(previewReadyMs.toFixed(2)),

          autosaveReadyMs: Number(autosaveReadyMs.toFixed(2)),

          paginationRuns: paginationSamples.length,

          autosaveRequests: saveRequests.length,

          successfulSaves: successfulSaves.length,

          longTaskCount: longTasks.length,

          initialReport,

          report,
        };

        console.log({
          scenario: result.scenario,
          run: result.run,
          pageCount: result.pageCount,
          builderReadyMs: result.builderReadyMs,
          typingDurationMs: result.typingDurationMs,
          previewReadyMs: result.previewReadyMs,
          autosaveReadyMs: result.autosaveReadyMs,
          paginationRuns: result.paginationRuns,
          autosaveRequests: result.autosaveRequests,
          longTaskCount: result.longTaskCount,
        });

        console.table(report.summary);

        // ==================================
        // SAVE JSON REPORT
        // ==================================

        const reportPath = testInfo.outputPath("performance-baseline.json");

        await writeFile(reportPath, JSON.stringify(result, null, 2), "utf8");

        await testInfo.attach("Performance baseline", {
          path: reportPath,
          contentType: "application/json",
        });
      } finally {
        await cleanup();
      }
    });
  }
}
