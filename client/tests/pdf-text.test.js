import test from "node:test";
import assert from "node:assert/strict";
import { extractPdfText, PDF_LIMITS } from "../src/utils/pdfText.js";
import { getDefaultSectionOrder } from "../src/constants/resumeSections.js";
import { sanitizeSectionOrder } from "../src/utils/customizationUtils.js";

const file = new File(["%PDF-1.7\nFake"], "resume.pdf");
function fixture({
  pages = 1,
  text = "Candidate experience and professional skills.",
} = {}) {
  let destroyed = 0;
  let cleaned = 0;
  const load = async () => () => ({
    promise: Promise.resolve({
      numPages: pages,
      getPage: async () => ({
        getTextContent: async () => ({ items: [{ str: text, hasEOL: true }] }),
        cleanup: () => {
          cleaned++;
        },
      }),
    }),
    destroy: async () => {
      destroyed++;
    },
  });
  return { load, stats: () => ({ destroyed, cleaned }) };
}
test("PDF text extraction releases page and worker", async () => {
  const mock = fixture({ pages: 2 });
  const result = await extractPdfText(file, mock);
  assert.equal(result.pageCount, 2);
  assert.match(result.text, /Candidate.*\nCandidate/);
  assert.deepEqual(mock.stats(), { destroyed: 1, cleaned: 2 });
});
test("rejects fake file, oversized document, scanned text and excess text", async () => {
  await assert.rejects(
    extractPdfText(new File(["wrong"], "fake.pdf"), fixture()),
    /valid PDF/,
  );
  await assert.rejects(
    extractPdfText(file, fixture({ pages: 11 })),
    /10 pages/,
  );
  await assert.rejects(
    extractPdfText(file, fixture({ text: "" })),
    /No readable/,
  );
  await assert.rejects(
    extractPdfText(
      file,
      fixture({ text: "a".repeat(PDF_LIMITS.characters + 1) }),
    ),
    /too much text/,
  );
});
test("already-cancelled extraction never loads parser", async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    extractPdfText(file, {
      signal: controller.signal,
      load: () => assert.fail(),
    }),
    { name: "AbortError" },
  );
});
test("new layout prioritizes skills for freshers and retains custom saved order", () => {
  const order = getDefaultSectionOrder("fresher");
  assert.deepEqual(order.slice(0, 3), ["personalInfo", "summary", "skills"]);
  const custom = [...order];
  [custom[2], custom[3]] = [custom[3], custom[2]];
  assert.deepEqual(sanitizeSectionOrder(custom, "fresher"), custom);
});

test("real PDF.js extracts a valid PDF without rendering it", async () => {
  const { samplePdf } = await import("../e2e/helpers/samplePdf.js");
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const result = await extractPdfText(new File([samplePdf()], "resume.pdf"), {
    load: async () => getDocument,
  });
  assert.equal(result.pageCount, 1);
  assert.match(result.text, /candidate@example.com/);
  assert.match(result.text, /React Node\.js/);
  assert.match(result.text, /\nSkills\n/);
});
