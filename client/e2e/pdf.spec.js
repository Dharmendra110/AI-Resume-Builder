import { test, expect } from "@playwright/test";

import { execFileSync } from "node:child_process";

import { fileURLToPath } from "node:url";

import {
  createPrintResume,
  registerAndCreate,
  openReadyResume,
} from "./helpers/resumeFixture.js";

const verifier = fileURLToPath(
  new URL(
    "../../scripts/verify-pdf.mjs",

    import.meta.url,
  ),
);

test("resume print document produces extractable multi-page A4 PDF", async ({
  page,
  context,
}, testInfo) => {
  const original = createPrintResume({
    long: true,

    template: "classic",
  });

  const fixture = await registerAndCreate(
    page,

    original,
  );

  let printPage;

  try {
    const root = await openReadyResume(
      page,

      fixture.resume,
    );

    const documentData = await root.evaluate((element) => {
      const styles = [
        ...document.querySelectorAll('style, link[rel="stylesheet"]'),
      ]
        .map((node) => {
          const clone = node.cloneNode(true);

          if (node instanceof HTMLLinkElement) {
            clone.href = node.href;

            clone.removeAttribute("crossorigin");
          }

          return clone.outerHTML;
        })
        .join("\n");

      const pages = Array.from(
        element.querySelectorAll(":scope > [data-resume-page]"),
      );

      return {
        baseURL: document.baseURI,

        styles,

        content: element.outerHTML,

        pageCount: pages.length,

        declaredPageCount: Number(element.dataset.pageCount),

        status: element.dataset.paginationStatus,

        text: element.textContent,
      };
    });

    const expectedPages = documentData.pageCount;

    expect(documentData.status).toBe("ready");

    expect(expectedPages).toBeGreaterThan(1);

    expect(expectedPages).toBe(documentData.declaredPageCount);

    printPage = await context.newPage();

    // Log failed stylesheet requests.

    printPage.on("requestfailed", (request) => {
      if (request.resourceType() === "stylesheet") {
        console.error(
          "Stylesheet request failed:",
          request.url(),
          request.failure()?.errorText,
        );
      }
    });

    const stylesheetStatus = await printPage.evaluate(() => {
      return Array.from(
        document.querySelectorAll('link[rel="stylesheet"]'),
      ).map((link) => {
        let rules = null;

        try {
          rules = link.sheet?.cssRules.length ?? null;
        } catch {
          // Cross-origin stylesheet restrictions.
        }

        return {
          href: link.href,

          loaded: Boolean(link.sheet),

          disabled: link.disabled,

          rules,
        };
      });
    });

    console.log("Print stylesheet status:");

    console.table(stylesheetStatus);

    for (const stylesheet of stylesheetStatus) {
      expect(stylesheet.loaded, `Stylesheet failed: ${stylesheet.href}`).toBe(
        true,
      );

      expect(stylesheet.disabled).toBe(false);
    }
    // Log unsuccessful stylesheet responses.

    printPage.on("response", (response) => {
      if (
        response.request().resourceType() === "stylesheet" &&
        !response.ok()
      ) {
        console.error(
          "Stylesheet response failed:",
          response.status(),
          response.url(),
        );
      }
    });

    // Establish the original application origin.

    const printOrigin = new URL(documentData.baseURL).origin;

    // Serve a blank document on the same origin,
    // without starting another React application.

    const printDocumentURL = `${printOrigin}/__pdf_test_document__`;

    await printPage.route(printDocumentURL, async (route) => {
      await route.fulfill({
        status: 200,

        contentType: "text/html",

        body: "<!DOCTYPE html><html><head></head><body></body></html>",
      });
    });

    await printPage.goto(printDocumentURL);

    // Copy the original resume document.

    await printPage.setContent(
      `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">

        <base href="${documentData.baseURL}">

        <title>Resume PDF Test</title>

        ${documentData.styles}
      </head>

      <body>
        ${documentData.content}
      </body>
    </html>
  `,
      {
        waitUntil: "load",
      },
    );

    await printPage.emulateMedia({
      media: "print",
    });

    await printPage.evaluate(async () => {
      await document.fonts.ready;
    });

    await printPage.emulateMedia({
      media: "print",
    });

    await printPage.evaluate(async () => {
      await document.fonts.ready;
    });

    const printRoot = printPage.getByTestId("resume-print-root");

    const printPages = printRoot.locator(":scope > [data-resume-page]");

    await expect(printPages).toHaveCount(expectedPages);

    const printLayout = await printPages.evaluateAll((elements) =>
      elements.map((element, index) => {
        const style = getComputedStyle(element);

        return {
          page: index + 1,

          width: element.offsetWidth,

          height: element.offsetHeight,

          display: style.display,

          breakAfter: style.breakAfter,

          hasContent: Boolean(element.textContent.trim()),
        };
      }),
    );

    console.log("Expected preview pages:", expectedPages);

    console.table(printLayout);

    for (const [index, item] of printLayout.entries()) {
      expect(item.hasContent).toBe(true);

      expect(item.display).toBe("block");

      expect(Math.abs(item.width - 793.7)).toBeLessThan(2);

      expect(Math.abs(item.height - 1122.52)).toBeLessThan(2);

      if (index < printLayout.length - 1) {
        expect(item.breakAfter).toBe("page");
      }
    }

    const path = testInfo.outputPath("resume-print.pdf");

    await printPage.pdf({
      path,

      format: "A4",

      printBackground: true,

      preferCSSPageSize: true,

      displayHeaderFooter: false,

      scale: 1,

      margin: {
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
      },
    });

    const expectedTexts = [
      "Alex Johnson",
      "React",
      "Node.js",

      ...original.projects.flatMap((project) =>
        project.description.split("\n").map((line) => line.split(":")[0] + ":"),
      ),
    ];

    execFileSync(
      process.execPath,

      [verifier, path, ...expectedTexts],

      {
        stdio: "inherit",
      },
    );

    const info = execFileSync(
      "pdfinfo",
      [path],

      {
        encoding: "utf8",

        env: {
          ...process.env,

          LC_ALL: "C",
        },
      },
    );

    const count = Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);

    await testInfo.attach("Generated resume", {
      path,

      contentType: "application/pdf",
    });

    console.log({
      expectedPages,

      actualPDFPages: count,
    });

    expect(count).toBe(expectedPages);
  } finally {
    await printPage?.close();

    await fixture.cleanup();
  }
});

test("export button becomes available when pagination is ready", async ({
  page,
}) => {
  const fixture = await registerAndCreate(
    page,

    createPrintResume(),
  );

  try {
    await openReadyResume(
      page,

      fixture.resume,
    );

    const exportButton = page.getByRole("button", {
      name: "Export PDF",
    });

    await expect(exportButton).toBeEnabled();

    await exportButton.click();

    // The fixture omits education,
    // so export recommendations appear.

    await expect(
      page.getByRole("heading", {
        name: /Resume Export Review/i,
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: "Continue to PDF",
      }),
    ).toBeVisible();
  } finally {
    await fixture.cleanup();
  }
});
