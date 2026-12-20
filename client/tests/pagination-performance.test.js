import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { paginateResumeDOM as before } from "./fixtures/domPaginationBefore.js";
import { paginateResumeDOM, paginateResumeDOMAsync, splitNodeAt } from "../src/utils/domPagination.js";
import { waitForResumeFonts, getFontGeneration } from "../src/utils/fontUtils.js";
import { nextPaginationFrame, runPaginationSteps } from "../src/utils/paginationScheduler.js";

// Synthetic geometry is deliberately deterministic, not a real browser layout.
// Each content character consumes one unit of available page height.
function fixture() {
  const dom = new JSDOM("<article class='resume-document'><div class='resume-template-content'></div></article><div id='stage'></div>", {
    pretendToBeVisual: true,
  });
  const { window: win } = dom;
  const doc = win.document;
  const content = doc.querySelector(".resume-template-content");
  content.innerHTML = '<header data-resume-section="personalInfo">Alex</header>' +
    '<section data-resume-section="projects"><h2 class="resume-section-title">Projects</h2><div class="resume-section-content">' +
    ['abcdefghij ', 'hello world '.repeat(20), '最后一项 😀'].map((value) =>
      `<div class="resume-entry"><div class="resume-entry-content"><p>${value}</p></div></div>`).join("") + '</div></section>';

  const proto = win.HTMLElement.prototype;
  Object.defineProperties(proto, {
    clientHeight: { configurable: true, get() { return this.matches(".resume-page") ? 100 : this.textContent.length; } },
    offsetHeight: { configurable: true, get() { return this.textContent.length; } },
    offsetTop: { configurable: true, get() { return 0; } },
    offsetParent: { configurable: true, get() { return this.parentElement; } },
    clientWidth: { configurable: true, get() { return 794; } },
    scrollWidth: { configurable: true, get() { return 794; } },
    scrollHeight: { configurable: true, get() { return this.textContent.length; } },
  });
  let reads = 0;
  win.getComputedStyle = () => { reads++; return { paddingBottom: "5px" }; };
  return {
    dom, win, source: doc.querySelector("article"), stage: doc.querySelector("#stage"),
    reads: () => reads,
    reset: () => { reads = 0; },
  };
}

test("optimized pagination preserves exact original page HTML with fewer geometry reads", () => {
  const f = fixture();
  try {
    const expected = before(f.source, f.stage).map((page) => page.outerHTML);
    const oldReads = f.reads();
    f.reset();
    const actual = paginateResumeDOM(f.source, f.stage).map((page) => page.outerHTML);
    assert.deepEqual(actual, expected);
    assert.ok(actual.length > 1);
    assert.ok(f.reads() < oldReads);
    console.log({ syntheticGeometryReadsBefore: oldReads, after: f.reads(), pageCount: actual.length });
  } finally { f.dom.window.close(); }
});

test("async pagination yields identical page boundaries", async () => {
  const f = fixture();
  try {
    const expected = paginateResumeDOM(f.source, f.stage).map((page) => page.outerHTML);
    const actual = await paginateResumeDOMAsync(f.source, f.stage, { budgetMs: 0 });
    assert.deepEqual(actual.map((page) => page.outerHTML), expected);
  } finally { f.dom.window.close(); }
});

test("cancellation stops scheduled pagination without completing stale generation", async () => {
  const f = fixture();
  const controller = new AbortController();
  try {
    const pending = paginateResumeDOMAsync(f.source, f.stage, { signal: controller.signal, budgetMs: 0 });
    controller.abort();
    await assert.rejects(pending, { name: "AbortError" });
    assert.equal(f.stage.children.length, 1);
    f.stage.replaceChildren();
    assert.equal(f.stage.children.length, 0);
  } finally { f.dom.window.close(); }
});

test("frame scheduler rejects aborted work and closes the iterator", async () => {
  const f = fixture();
  const controller = new AbortController();
  let finalized = false;
  function* steps() {
    try { yield; yield; return 42; }
    finally { finalized = true; }
  }
  try {
    const pending = runPaginationSteps(steps(), { win: f.win, signal: controller.signal, budgetMs: 0 });
    controller.abort();
    await assert.rejects(pending, { name: "AbortError" });
    assert.equal(finalized, true);
    await assert.rejects(async () => nextPaginationFrame(f.win, controller.signal), { name: "AbortError" });
  } finally { f.dom.window.close(); }
});

test("split preserves nested markup and Unicode text", () => {
  const f = fixture();
  try {
    const element = f.win.document.createElement("div");
    element.innerHTML = "<strong>React 😀</strong> <em>Node.js भारत</em>";
    const text = element.textContent;
    const { first, remaining } = splitNodeAt(element, "React 😀 ".length);
    assert.equal(first.textContent + remaining.textContent, text);
    assert.ok(first.querySelector("strong"));
    assert.ok(remaining.querySelector("em"));
  } finally { f.dom.window.close(); }
});

function mockFonts() {
  const fonts = new EventTarget();
  let requests = 0;
  Object.assign(fonts, {
    status: "loaded",
    ready: Promise.resolve(),
    check: () => true,
    load: async () => { requests++; return []; },
  });
  return { doc: { fonts }, fonts, requests: () => requests };
}

test("font cache reuses glyph coverage, invalidates on font events and isolates documents", async () => {
  const a = mockFonts();
  const b = mockFonts();
  await waitForResumeFonts(a.doc, "Arial", "abc");
  await waitForResumeFonts(a.doc, "Arial", "cabba");
  assert.equal(a.requests(), 4);
  await waitForResumeFonts(a.doc, "Arial", "abc😀");
  assert.equal(a.requests(), 8);
  const oldGeneration = getFontGeneration(a.doc);
  a.fonts.dispatchEvent(new Event("loadingdone"));
  assert.equal(getFontGeneration(a.doc), oldGeneration + 1);
  await waitForResumeFonts(a.doc, "Arial", "abc");
  assert.equal(a.requests(), 12);
  await waitForResumeFonts(b.doc, "Arial", "abc");
  assert.equal(b.requests(), 4);
});

test("cancelled font preparation is not cached", async () => {
  const a = mockFonts();
  const controller = new AbortController();
  const pending = waitForResumeFonts(a.doc, "Arial", "abc", { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { name: "AbortError" });
  await waitForResumeFonts(a.doc, "Arial", "abc");
  assert.equal(a.requests(), 8);
});
