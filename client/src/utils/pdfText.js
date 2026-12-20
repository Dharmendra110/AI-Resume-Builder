export const PDF_LIMITS = Object.freeze({ bytes: 5 * 1024 * 1024, pages: 10, characters: 40000 });

async function loadPdf() {
  const [pdf, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  return pdf.getDocument;
}

// Injectable loader for parser boundary tests; PDF.js remains lazy-loaded.
export async function extractPdfText(file, { signal, load = loadPdf } = {}) {
  signal?.throwIfAborted();
  if (!file || !/\.pdf$/i.test(file.name) || !file.size || file.size > PDF_LIMITS.bytes) {
    throw new Error("Choose a PDF file up to 5 MB.");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") {
    throw new Error("This file is not a valid PDF.");
  }
  const getDocument = await load();
  signal?.throwIfAborted();
  const task = getDocument({ data: bytes, enableXfa: false, useSystemFonts: false, stopAtErrors: true });
  let cleanupPromise;
  const destroy = () => cleanupPromise ??= task.destroy().catch(() => {});
  const abort = () => { void destroy(); };
  signal?.addEventListener("abort", abort, { once: true });
  try {
    const pdf = await task.promise;
    signal?.throwIfAborted();
    if (pdf.numPages > PDF_LIMITS.pages) throw new Error("PDF must contain at most 10 pages.");
    const pages = [];
    let length = 0;
    for (let index = 1; index <= pdf.numPages; index++) {
      signal?.throwIfAborted();
      const page = await pdf.getPage(index);
      try {
        const content = await page.getTextContent();
        signal?.throwIfAborted();
        const text = content.items.map((item) => typeof item.str === "string" ? item.str + (item.hasEOL ? "\n" : " ") : "").join("").trim();
        length += text.length + 1;
        if (length > PDF_LIMITS.characters) throw new Error("PDF contains too much text (40,000 character limit).");
        pages.push(text);
      } finally {
        page.cleanup();
      }
    }
    const text = pages.join("\n").trim();
    if (text.length < 30 || !/\p{L}/u.test(text)) throw new Error("No readable resume text found. Scanned PDFs require OCR before analysis.");
    return { text, pageCount: pdf.numPages };
  } catch (error) {
    signal?.throwIfAborted();
    if (error.name === "PasswordException") throw new Error("Password-protected PDFs are not supported.");
    if (error.name === "InvalidPDFException" || error.name === "FormatError") throw new Error("Unable to read this PDF. Export a valid text-based PDF and try again.");
    throw error;
  } finally {
    signal?.removeEventListener("abort", abort);
    await destroy();
  }
}
