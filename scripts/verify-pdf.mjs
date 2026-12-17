import { existsSync, statSync } from "node:fs";

import { execFileSync } from "node:child_process";

import assert from "node:assert/strict";

const [file, ...expectedTexts] = process.argv.slice(2);

if (!file || !existsSync(file)) {
  console.error(
    "Usage: node scripts/verify-pdf.mjs <pdf-file> [expected-text...]",
  );

  process.exit(1);
}

function normalizeText(value) {
  return String(value)
    .normalize("NFKC")
    .replace(/\s+/gu, " ")
    .trim()
    .toLowerCase();
}

function run(command, args) {
  try {
    return execFileSync(command, args, {
      encoding: "utf8",

      maxBuffer: 20 * 1024 * 1024,

      env: {
        ...process.env,

        LC_ALL: "C",
      },
    });
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new Error(
        `${command} is unavailable. Install Poppler and add it to PATH.`,
      );
    }

    throw error;
  }
}

function verifyPDF() {
  assert.ok(
    statSync(file).size > 0,

    "PDF file is empty.",
  );

  const summary = run("pdfinfo", [file]);

  const pageCountMatch = summary.match(/^Pages:\s+(\d+)/m);

  assert.ok(pageCountMatch, "PDF page count is unavailable.");

  const pageCount = Number(pageCountMatch[1]);

  assert.ok(pageCount > 0);

  // Verify dimensions of every page.

  const details = run("pdfinfo", [
    "-f",
    "1",

    "-l",
    String(pageCount),

    "-box",

    file,
  ]);

  const sizes = [
    ...details.matchAll(
      /^Page(?:\s+\d+)?\s+size:\s+([\d.]+)\s+x\s+([\d.]+)\s+pts/gm,
    ),
  ];

  assert.equal(
    sizes.length,
    pageCount,

    "Unable to verify all page dimensions.",
  );

  for (const [index, match] of sizes.entries()) {
    const width = Number(match[1]);

    const height = Number(match[2]);

    assert.ok(
      Math.abs(width - 595.28) <= 2,

      `Page ${index + 1} width is not A4.`,
    );

    assert.ok(
      Math.abs(height - 841.89) <= 2,

      `Page ${index + 1} height is not A4.`,
    );
  }

  const extracted = run("pdftotext", ["-enc", "UTF-8", file, "-"]);

  const text = normalizeText(extracted);

  assert.ok(
    text.length > 0,

    "No selectable text was extracted.",
  );

  for (const expected of expectedTexts) {
    assert.ok(
      text.includes(normalizeText(expected)),

      `Expected PDF text missing: ${expected}`,
    );
  }

  // Check each individual page.

  for (let page = 1; page <= pageCount; page++) {
    const pageText = run("pdftotext", [
      "-f",
      String(page),

      "-l",
      String(page),

      "-enc",
      "UTF-8",

      file,

      "-",
    ]);

    assert.ok(
      normalizeText(pageText).length > 0,

      `Page ${page} is blank or contains no extractable text.`,
    );
  }

  console.log("PDF verification passed.");

  console.log({
    pageCount,

    allPagesA4: true,

    extractableText: true,

    expectedTextsFound: expectedTexts.length,
  });
}

try {
  verifyPDF();
} catch (error) {
  console.error(
    "PDF verification failed:",

    error.message,
  );

  process.exitCode = 1;
}
