import { test, expect } from "@playwright/test";

import {
  createPrintResume,
  registerAndCreate,
  openReadyResume,
} from "./helpers/resumeFixture.js";

const templates = [
  "classic",
  "modern",
  "minimal",
  "developer",
  "fresher",
  "executive",
];

for (const template of templates) {
  test(`${template} renders physical A4 pages`, async ({ page }) => {
    const fixture = await registerAndCreate(
      page,

      createPrintResume({
        template,
      }),
    );

    try {
      const root = await openReadyResume(
        page,

        fixture.resume,
      );

      const pages = root.locator(":scope > [data-resume-page]");

      expect(await pages.count()).toBeGreaterThan(0);

      await expect(pages.first()).toHaveClass(new RegExp(`resume-${template}`));

      await expect(pages.first()).toContainText("Alex Johnson");

      const dimensions = await pages.evaluateAll((elements) =>
        elements.map((element) => ({
          width: element.offsetWidth,

          height: element.offsetHeight,
        })),
      );

      for (const item of dimensions) {
        expect(Math.abs(item.width - 793.7)).toBeLessThan(2);

        expect(Math.abs(item.height - 1122.52)).toBeLessThan(2);
      }
    } finally {
      await fixture.cleanup();
    }
  });
}

test("long resumes preserve all project contributions", async ({ page }) => {
  const original = createPrintResume({
    long: true,
    template: "developer",
  });

  const fixture = await registerAndCreate(page, original);

  try {
    const root = await openReadyResume(page, fixture.resume);

    const pages = root.locator(":scope > [data-resume-page]");

    expect(await pages.count()).toBeGreaterThan(1);

    const renderedText = await root.textContent();

    for (const project of original.projects) {
      const lines = project.description.split("\n");

      for (const line of lines) {
        const marker = line.split(":")[0] + ":";

        expect(renderedText).toContain(marker);
      }
    }

    const pageChecks = await pages.evaluateAll((elements) =>
      elements.map((page) => {
        const content = page.querySelector(".resume-template-content");

        const padding = parseFloat(getComputedStyle(page).paddingBottom);

        return {
          fits:
            content.offsetTop + content.offsetHeight <=
            page.clientHeight - padding + 1,

          hasContent: Boolean(content.textContent.trim()),
        };
      }),
    );

    for (const result of pageChecks) {
      expect(result.fits).toBe(true);

      expect(result.hasContent).toBe(true);
    }
  } finally {
    await fixture.cleanup();
  }
});

test("preview zoom does not change physical pages", async ({ page }) => {
  await page.setViewportSize({
    width: 1440,

    height: 900,
  });

  const fixture = await registerAndCreate(
    page,

    createPrintResume({
      long: true,
    }),
  );

  try {
    const root = await openReadyResume(
      page,

      fixture.resume,
    );

    const before = await root.getAttribute("data-page-count");

    await page
      .getByRole("button", {
        name: "Reset zoom to 100 percent",
      })
      .click();

    await page
      .getByRole("button", {
        name: "Zoom in",
        exact: true,
      })
      .click();

    await expect(root).toHaveAttribute(
      "data-page-count",

      before,
    );

    await page
      .getByRole("button", {
        name: "Fit preview to width",
      })
      .click();

    await expect(root).toHaveAttribute(
      "data-page-count",

      before,
    );
  } finally {
    await fixture.cleanup();
  }
});
