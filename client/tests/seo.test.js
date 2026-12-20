import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import {
  getPageMetadata,
  normalizeSiteOrigin,
  getWebApplicationData,
  serializeStructuredData,
} from "../src/seo/siteMetadata.js";
import { applyPageMetadata } from "../src/seo/applyPageMetadata.js";
import { createSeoAssets, seoAssetsPlugin } from "../scripts/seoAssets.js";
import { summarizeVital } from "../src/performance/webVitals.js";

const origin = "https://resume.example";

test("site origin defaults to private and rejects invalid deployment URLs", () => {
  assert.equal(normalizeSiteOrigin(""), null);
  assert.equal(normalizeSiteOrigin(origin + "/"), origin);
  for (const value of ["http://localhost:4173", origin + "/path", origin + "?secret=s", "https://u:p@resume.example"]) {
    assert.throws(() => normalizeSiteOrigin(value));
  }
});

test("only landing page is indexable with a configured domain", () => {
  const home = getPageMetadata("/", origin);
  assert.equal(home.canonical, origin + "/");
  assert.equal(home.robots, "index, follow");
  assert.equal(getPageMetadata("/", null).robots, "noindex, nofollow");
  for (const route of ["/login", "/register", "/homepage", "/builderpage", "/profile", "/ats", "/templates", "/unknown"]) {
    assert.equal(getPageMetadata(route, origin).canonical, null);
    assert.equal(getPageMetadata(route, origin).robots, "noindex, nofollow");
  }
  assert.equal(getPageMetadata("/constructor", origin).title, "Page not found | ResumeAI");
});

test("build assets list only the public landing page and avoid guessed URLs", () => {
  const local = createSeoAssets(null);
  assert.equal(local.sitemap, null);
  assert.doesNotMatch(local.robots, /Sitemap:/);
  const production = createSeoAssets(origin);
  assert.match(production.robots, /Sitemap: https:\/\/resume\.example\/sitemap\.xml/);
  assert.equal((production.sitemap.match(/<loc>/g) ?? []).length, 1);
  assert.ok(production.sitemap.includes(`<loc>${origin}/</loc>`));
  assert.doesNotMatch(production.sitemap, /builderpage|profile|homepage/);
});

test("production HTML receives static SEO metadata; local HTML stays noindex", () => {
  const html = '<meta name="robots" content="noindex, nofollow">';
  const published = seoAssetsPlugin(origin).transformIndexHtml(html);
  assert.match(published.html, /index, follow/);
  assert.ok(published.tags.some((tag) => tag.attrs?.rel === "canonical"));
  const local = seoAssetsPlugin("").transformIndexHtml(html);
  assert.equal(local.html, html);
  assert.deepEqual(local.tags, []);
});

test("route metadata removes canonical and structured data from private routes; restores on back navigation", () => {
  const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>");
  try {
    const doc = dom.window.document;
    applyPageMetadata(doc, "/", origin);
    assert.equal(doc.querySelector('link[rel="canonical"]').href, origin + "/");
    applyPageMetadata(doc, "/builderpage", origin);
    assert.equal(doc.querySelector('meta[name="robots"]').content, "noindex, nofollow");
    assert.equal(doc.querySelector('link[rel="canonical"]'), null);
    assert.equal(doc.getElementById("resume-web-application"), null);
    assert.equal(doc.title, "Resume builder | ResumeAI");
    applyPageMetadata(doc, "/", origin);
    applyPageMetadata(doc, "/", origin);
    assert.equal(doc.querySelectorAll('link[rel="canonical"]').length, 1);
    assert.equal(doc.querySelectorAll('meta[name="robots"]').length, 1);
    assert.equal(JSON.parse(doc.getElementById("resume-web-application").textContent).url, origin + "/");
  } finally {
    dom.window.close();
  }
});

test("structured data is escaped and does not invent rating or offers", () => {
  assert.doesNotMatch(serializeStructuredData({ x: "</script>" }), /</);
  const data = getWebApplicationData(origin);
  assert.equal(data.aggregateRating, undefined);
  assert.equal(data.offers, undefined);
});

test("Web Vitals summaries discard attribution and identifiers", () => {
  assert.deepEqual(summarizeVital({ name: "LCP", value: 1234.56789, rating: "good", id: "private", attribution: { element: "private" } }), {
    name: "LCP", value: 1234.568, rating: "good", unit: "ms",
  });
  assert.equal(summarizeVital({ name: "CLS", value: 0.007, rating: "good" }).unit, "unitless");
  assert.equal(summarizeVital({ name: "INP", value: NaN }), null);
});
