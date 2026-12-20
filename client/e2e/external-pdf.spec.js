import { test, expect } from "@playwright/test";

import {
  createPrintResume,
  registerAndCreate,
} from "./helpers/resumeFixture.js";

import { samplePdf } from "./helpers/samplePdf.js";

test("rename persists and external PDF is scored without a saved analysis", async ({
  page,
}) => {
  const fixture = await registerAndCreate(page, createPrintResume());

  try {
    await page.goto("/ats");

    await page
      .getByRole("button", {
        name: "Rename " + fixture.resume.title,
        exact: true,
      })
      .click();

    await page.getByLabel("Resume Title").fill("Frontend Developer Resume");

    await page
      .getByRole("button", {
        name: "Save Changes",
      })
      .click();

    await expect(
      page.getByRole("heading", {
        name: "Frontend Developer Resume",
      }),
    ).toBeVisible();

    // Verify renamed title survives reload

    await page.reload();

    await expect(
      page.getByRole("heading", {
        name: "Frontend Developer Resume",
      }),
    ).toBeVisible();

    // Open external PDF analyzer

    await page
      .getByRole("link", {
        name: "Upload PDF for ATS analysis",
      })
      .click();

    await page.getByLabel("Resume PDF").setInputFiles({
      name: "candidate.pdf",
      mimeType: "application/pdf",
      buffer: samplePdf(),
    });

    await page
      .getByLabel("Job Description (Optional)")
      .fill("React and Python");

    await page
      .getByRole("button", {
        name: "Analyze PDF",
      })
      .click();

    const results = page.getByRole("region", {
      name: "PDF analysis results",
    });

    await expect(results).toContainText("candidate.pdf", {
      timeout: 45000,
    });

    await expect(results).toContainText("Matched: React");

    await expect(results).toContainText("Missing: Python");
  } finally {
    await fixture.cleanup();
  }
});
