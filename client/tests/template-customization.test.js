import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query";
import reducer, { editorOpened } from "../src/features/editor/resumeEditorSlice.js";
import { createEditorCommands } from "../src/features/editor/editorCommands.js";
import { selectEditorResume, selectEditorVersion, selectEditorDirty } from "../src/features/editor/resumeEditorSelectors.js";
import * as selectors from "../src/features/templates/customizationSelectors.js";
import { createDefaultResume, createProject } from "../src/constants/defaultResume.js";
import { TEMPLATES } from "../src/constants/templates.js";
import { CUSTOMIZATION_PRESETS, CUSTOMIZATION_LIMITS } from "../src/constants/customization.js";
import { filterTemplates, getTemplatePatch, createTemplatePreviewData } from "../src/utils/templateUtils.js";
import { normalizeTemplateCatalog } from "../src/features/templates/templateCatalog.js";
import { installTemplateEndpoints } from "../src/features/templates/templateEndpoints.js";
import { getEditorPayload } from "../src/services/resumeService.js";

function editor() {
  const store = configureStore({ reducer: { resumeEditor: reducer } });
  const resume = createDefaultResume();
  resume.projects = [{ ...createProject(), title: "Project" }];
  store.dispatch(editorOpened({ editorId: "e", resume, persistence: "local" }));
  return {
    select: (selector) => selector(store.getState(), "e"),
    commands: createEditorCommands(store, "e"),
  };
}
test("summary edit preserves every design selector reference", () => {
  const { select, commands } = editor();
  const inputs = [selectors.selectTypography, selectors.selectSpacing, selectors.selectCustomization,
    selectors.selectSelectedTemplate, selectors.selectSectionOrder, selectors.selectHiddenSections];
  const before = inputs.map(select);
  commands.updateSummary("Test summary");
  inputs.forEach((selector, index) => assert.equal(select(selector), before[index]));
});
test("color change does not replace typography or spacing", () => {
  const { select, commands } = editor();
  const typography = select(selectors.selectTypography);
  const spacing = select(selectors.selectSpacing);
  commands.updateCustomization({ accentColor: "#123456" });
  assert.equal(select(selectors.selectAccentColor), "#123456");
  assert.equal(select(selectors.selectTypography), typography);
  assert.equal(select(selectors.selectSpacing), spacing);
});
test("margin change preserves typography, section order and content", () => {
  const { select, commands } = editor();
  const before = select(selectEditorResume);
  const typography = select(selectors.selectTypography);
  commands.updateCustomization({ pageMargin: 17 });
  const after = select(selectEditorResume);
  assert.equal(after.customization.pageMargin, 17);
  assert.equal(after.projects, before.projects);
  assert.equal(after.sectionOrder, before.sectionOrder);
  assert.equal(select(selectors.selectTypography), typography);
  assert.equal(select(selectEditorDirty), true);
});
test("font and margin limits remain canonical and A4 locked", () => {
  const { select, commands } = editor();
  commands.updateCustomization({ fontFamily: "unknown", fontSize: 500, lineHeight: 0, pageMargin: 100, pageSize: "Letter" });
  const settings = select(selectors.selectCustomization);
  assert.equal(settings.fontFamily, "Arial");
  assert.equal(settings.fontSize, CUSTOMIZATION_LIMITS.fontSize.max);
  assert.equal(settings.lineHeight, CUSTOMIZATION_LIMITS.lineHeight.min);
  assert.equal(settings.pageMargin, CUSTOMIZATION_LIMITS.pageMargin.max);
  assert.equal(settings.pageSize, "A4");
});
test("all three presets preserve content and current color", () => {
  const { select, commands } = editor();
  commands.updateCustomization({ accentColor: "#123456" });
  const before = select(selectEditorResume);
  for (const preset of CUSTOMIZATION_PRESETS) {
    commands.applyCustomizationPreset(preset.id);
    const after = select(selectEditorResume);
    for (const [key, value] of Object.entries(preset.settings)) assert.equal(after.customization[key], value);
    assert.equal(after.customization.accentColor, "#123456");
    assert.equal(after.projects, before.projects);
  }
});
test("switch all six templates without changing content or custom settings", () => {
  const { select, commands } = editor();
  commands.updateCustomization({ pageMargin: 19 });
  const before = select(selectEditorResume);
  for (const template of TEMPLATES) {
    commands.setTemplate(template.id);
    assert.equal(select(selectors.selectTemplateId), template.id);
    assert.equal(select(selectEditorResume).projects, before.projects);
    assert.equal(select(selectEditorResume).customization, before.customization);
  }
});
test("recommended defaults and legacy template alias", () => {
  const { select, commands } = editor();
  commands.setTemplate("template2", { useRecommendedSettings: true });
  assert.equal(select(selectors.selectTemplateId), "modern");
  assert.equal(select(selectors.selectLegacyTemplate), "template2");
  assert.equal(select(selectors.selectIsCustomized), false);
  commands.updateCustomization({ fontSize: 13 });
  assert.equal(select(selectors.selectIsCustomized), true);
  commands.resetCustomization();
  assert.equal(select(selectors.selectIsCustomized), false);
});
test("visibility and reorder preserve personal info lock and content", () => {
  const { select, commands } = editor();
  const before = select(selectEditorResume);
  commands.toggleSectionVisibility("personalInfo");
  commands.reorderSections(0, 1);
  assert.equal(select(selectEditorVersion), 0);
  commands.toggleSectionVisibility("projects");
  commands.reorderSections(1, 2);
  assert.equal(select(selectors.selectSectionOrder)[0], "personalInfo");
  assert.deepEqual(select(selectors.selectHiddenSections), ["projects"]);
  assert.equal(select(selectEditorResume).projects, before.projects);
  commands.resetResumeDesign();
  assert.deepEqual(select(selectors.selectHiddenSections), []);
  assert.deepEqual(select(selectors.selectSectionOrder), before.sectionOrder);
});
test("section content flags are stable when style or nonempty content changes", () => {
  const { select, commands } = editor();
  const before = select(selectors.selectSectionContentFlags);
  commands.updateCustomization({ pageMargin: 18 });
  assert.equal(select(selectors.selectSectionContentFlags), before);
  commands.updateSummary("Some summary");
  const after = select(selectors.selectSectionContentFlags);
  assert.equal(after.summary, true);
  assert.equal(after.projects, true);
  commands.updateSummary("Another summary");
  assert.equal(select(selectors.selectSectionContentFlags), after);
});
test("unchanged design edits do not increment version", () => {
  const { select, commands } = editor();
  commands.updateCustomization({ ...select(selectors.selectCustomization) });
  commands.setTemplate(select(selectors.selectTemplateId));
  assert.equal(select(selectEditorVersion), 0);
});
test("preview and autosave payload use canonical design", () => {
  const { select, commands } = editor();
  commands.setTemplate("executive");
  commands.updateCustomization({ pageMargin: 18, fontSize: 12, accentColor: "#123456" });
  const resume = select(selectEditorResume);
  const payload = getEditorPayload(resume);
  assert.equal(payload.template, "executive");
  assert.deepEqual(payload.customization, resume.customization);
  const preview = createTemplatePreviewData(resume, "modern");
  assert.equal(preview.customization.pageMargin, 18);
  assert.equal(resume.template, "executive");
  assert.deepEqual(Object.keys(getTemplatePatch(resume, "modern")).sort(), ["customization", "template"]);
});
test("catalog validation preserves canonical order and renderer colors", () => {
  const remote = structuredClone(TEMPLATES).reverse();
  remote[0].accentColor = "#abcdef";
  assert.deepEqual(normalizeTemplateCatalog(remote), TEMPLATES);
});
test("catalog rejects partial, unknown, duplicate or malformed entries", () => {
  for (const input of [
    null, TEMPLATES.slice(1), [...TEMPLATES.slice(1), TEMPLATES[1]],
    [{ ...TEMPLATES[0], id: "unknown" }, ...TEMPLATES.slice(1)],
    [{ ...TEMPLATES[0], recommendedFor: null }, ...TEMPLATES.slice(1)],
  ]) assert.throws(() => normalizeTemplateCatalog(input), /Invalid template catalog/);
});
test("catalog filters remain local and combine query/category", () => {
  const catalog = normalizeTemplateCatalog(TEMPLATES);
  assert.deepEqual(filterTemplates(catalog, { search: "developer", category: "technical" }).map((x) => x.id), ["developer"]);
  assert.equal(filterTemplates(catalog, { search: "no such template" }).length, 0);
});

function cache(list) {
  let account = "a";
  const api = installTemplateEndpoints(createApi({
    reducerPath: "testApi", baseQuery: fakeBaseQuery(), endpoints: () => ({}),
  }), { list, getAccount: () => account });
  const store = configureStore({
    reducer: {
      [api.reducerPath]: api.reducer,
      auth: (state = { status: "authenticated", user: { id: "a" } }, action) =>
        action.type === "switch" ? { status: "authenticated", user: { id: action.payload.accountId } } : state,
      sessionScope: (state = { accountId: "a", epoch: 1 }, action) => action.type === "switch" ? action.payload : state,
    },
    middleware: (getDefault) => getDefault().concat(api.middleware),
  });
  const fetch = (scope = { accountId: "a", epoch: 1 }, options) =>
    store.dispatch(api.endpoints.listTemplates.initiate({ scope }, options));
  return {
    fetch, store, api,
    switch: (scope) => { account = scope.accountId; store.dispatch({ type: "switch", payload: scope }); },
    cleanup: () => store.dispatch(api.util.resetApiState()),
  };
}
test("RTK Query deduplicates concurrent and cached catalog loads", async () => {
  let calls = 0;
  const c = cache(async (options) => { calls++; assert.equal(options.expectedAccountId, "a"); return TEMPLATES; });
  try {
    await Promise.all([c.fetch().unwrap(), c.fetch().unwrap()]);
    await c.fetch().unwrap();
    assert.equal(calls, 1);
    await c.fetch(undefined, { forceRefetch: true }).unwrap();
    assert.equal(calls, 2);
  } finally { c.cleanup(); }
});
test("catalog account and epoch change makes a separate request", async () => {
  const calls = [];
  const c = cache(async (options) => { calls.push(options.expectedAccountId); return TEMPLATES; });
  try {
    await c.fetch().unwrap();
    c.switch({ accountId: "b", epoch: 2 });
    await c.fetch({ accountId: "b", epoch: 2 }).unwrap();
    assert.deepEqual(calls, ["a", "b"]);
  } finally { c.cleanup(); }
});
test("stale scope before request performs no network call", async () => {
  let calls = 0;
  const c = cache(async () => { calls++; return TEMPLATES; });
  try {
    const result = await c.fetch({ accountId: "b", epoch: 1 });
    assert.equal(result.error.data.code, "ACCOUNT_CHANGED");
    assert.equal(calls, 0);
  } finally { c.cleanup(); }
});
test("late result after session switch is rejected", async () => {
  let finish;
  const c = cache(() => new Promise((resolve) => { finish = resolve; }));
  try {
    const request = c.fetch();
    c.switch({ accountId: "b", epoch: 2 });
    finish(TEMPLATES);
    const result = await request;
    assert.equal(result.error.data.code, "ACCOUNT_CHANGED");
    assert.equal(result.data, undefined);
  } finally { c.cleanup(); }
});
test("invalid response is an RTK error rather than usable cache", async () => {
  const c = cache(async () => []);
  try {
    const result = await c.fetch();
    assert.match(result.error.data.message, /Invalid template catalog/);
    assert.equal(result.data, undefined);
  } finally { c.cleanup(); }
});
test("cancellation propagates to the secure request signal", async () => {
  let signal;
  const c = cache((options) => {
    signal = options.signal;
    return new Promise((resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));
  });
  try {
    const request = c.fetch();
    request.abort();
    const result = await request;
    assert.equal(signal.aborted, true);
    assert.ok(result.error);
  } finally { c.cleanup(); }
});
