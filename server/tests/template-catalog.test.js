import test from "node:test";
import assert from "node:assert/strict";
import { TEMPLATE_IDS, TEMPLATE_COLORS } from "../src/constants/resume.js";
import { getTemplateCatalog } from "../src/constants/templateCatalog.js";

test("catalog includes each supported server template exactly once with its canonical color", () => {
  const catalog = getTemplateCatalog();
  assert.deepEqual(catalog.map((item) => item.id), TEMPLATE_IDS);
  assert.equal(new Set(catalog.map((item) => item.id)).size, 6);
  for (const item of catalog) {
    assert.equal(item.accentColor, TEMPLATE_COLORS[item.id]);
    assert.ok(item.name && item.category && item.description);
    assert.ok(item.recommendedFor.length);
  }
});
test("catalog never exposes mutable shared metadata", () => {
  const first = getTemplateCatalog();
  first[0].name = "Changed";
  first[0].recommendedFor.push("Changed");
  const next = getTemplateCatalog();
  assert.notEqual(next[0].name, "Changed");
  assert.ok(!next[0].recommendedFor.includes("Changed"));
});
