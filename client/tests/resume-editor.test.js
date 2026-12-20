import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";

import reducer, { editorOpened, editorClosed, editorSaved } from "../src/features/editor/resumeEditorSlice.js";
import {
  selectEditor, selectEditorResume, selectEditorField, selectEditorSectionItems,
  selectEditorItem, selectEditorSectionIds, selectEditorDirty, selectEditorVersion,
} from "../src/features/editor/resumeEditorSelectors.js";
import { createEditorCommands } from "../src/features/editor/editorCommands.js";
import { DYNAMIC_SECTIONS } from "../src/features/editor/editorModel.js";
import { createDefaultResume, createExperience, createProject, createEducation } from "../src/constants/defaultResume.js";
import { FORM_LIMITS } from "../src/constants/formOptions.js";
import { getDefaultSectionOrder } from "../src/constants/resumeSections.js";
import { defaultResumeData } from "../src/context/resumeContextValue.js";
import { getEditorPayload } from "../src/services/resumeService.js";
import { toLegacyResume } from "../src/utils/legacyResume.js";

function setup({ cloud = true, resume = createDefaultResume() } = {}) {
  let account = "a";
  const store = configureStore({
    reducer: {
      resumeEditor: reducer,
      auth: (state = { status: "authenticated", user: { id: "a" } }, action) =>
        action.type === "test/auth" ? action.payload : state,
      sessionScope: (state = { accountId: "a", epoch: 1 }, action) =>
        action.type === "test/scope" ? action.payload : state,
    },
  });
  const editorId = "editor";
  const open = (id, value, persistence = "cloud") => store.dispatch(editorOpened({
    editorId: id, resume: value, persistence, ownerId: persistence === "cloud" ? "a" : null,
    epoch: persistence === "cloud" ? 1 : null,
  }));
  open(editorId, resume, cloud ? "cloud" : "local");
  const commands = createEditorCommands(store, editorId, () => account);
  const read = () => selectEditorResume(store.getState(), editorId);
  const entry = () => selectEditor(store.getState(), editorId);
  const dirty = () => selectEditorDirty(store.getState(), editorId);
  const version = () => selectEditorVersion(store.getState(), editorId);
  const switchScope = (id, epoch) => {
    account = id;
    store.dispatch({ type: "test/scope", payload: { accountId: id, epoch } });
    store.dispatch({ type: "test/auth", payload: { status: "authenticated", user: { id } } });
  };
  return { store, editorId, commands, read, entry, dirty, version, open, switchScope };
}

test("all nine sections round-trip through normalized editor state", () => {
  const resume = createDefaultResume();
  resume.education = [createEducation()];
  resume.experience = [createExperience()];
  resume.projects = [createProject()];
  const { entry, read, dirty } = setup({ resume });
  assert.deepEqual(read(), resume);
  assert.deepEqual(Object.keys(entry().sections).sort(), DYNAMIC_SECTIONS.slice().sort());
  assert.equal(entry().sections.projects.ids[0], resume.projects[0].id);
  assert.equal(dirty(), false);
});

test("canonical selector result is stable after unrelated actions", () => {
  const { read, store } = setup();
  const before = read();
  store.dispatch({ type: "unrelated" });
  assert.equal(read(), before);
});

test("personal info edit structurally shares other sections", () => {
  const { commands, read, dirty } = setup();
  const before = read();
  commands.updatePersonalInfo("fullName", "Example Person");
  const after = read();
  assert.equal(after.personalInfo.fullName, "Example Person");
  assert.notEqual(after.personalInfo, before.personalInfo);
  assert.equal(after.projects, before.projects);
  assert.equal(after.skills, before.skills);
  assert.equal(after.customization, before.customization);
  assert.equal(dirty(), true);
});

test("summary edit does not alter personal info or section entities", () => {
  const { commands, read, entry } = setup();
  const before = read();
  const sections = entry().sections;
  commands.updateSummary("New professional summary");
  assert.equal(read().summary, "New professional summary");
  assert.equal(read().personalInfo, before.personalInfo);
  assert.equal(entry().sections, sections);
});

test("identical writes and invalid fields do not change versions", () => {
  const { commands, read, version } = setup();
  const before = read();
  commands.updateSummary(before.summary);
  commands.updatePersonalInfo("unknown", "bad");
  commands.setResumeType("invalid");
  assert.equal(version(), 0);
  assert.equal(read(), before);
});

test("all six repeatable sections add, update, reorder and remove", () => {
  const { commands, store, editorId } = setup();
  for (const section of DYNAMIC_SECTIONS) {
    const first = commands.addSectionItem(section);
    const second = commands.addSectionItem(section);
    assert.ok(first && second && first !== second);
    const ids = () => selectEditorSectionIds(store.getState(), editorId, section);
    const item = () => selectEditorItem(store.getState(), editorId, section, first);
    const key = Object.keys(item()).find((field) => field !== "id" && typeof item()[field] === "string");
    commands.updateSectionItem(section, first, { [key]: "Changed", id: "cannot-replace" });
    assert.equal(item()[key], "Changed");
    assert.equal(item().id, first);
    commands.reorderSectionItems(section, 0, 1);
    assert.deepEqual(ids(), [second, first]);
    commands.deleteSectionItem(section, second);
    assert.deepEqual(ids(), [first]);
  }
});

test("editing one entity preserves sibling entity and other section references", () => {
  const { commands, store, editorId, read } = setup();
  const first = commands.addSectionItem("projects");
  const second = commands.addSectionItem("projects");
  const before = read();
  const other = selectEditorItem(store.getState(), editorId, "projects", second);
  const ids = selectEditorSectionIds(store.getState(), editorId, "projects");
  commands.updateSectionItem("projects", first, { title: "New" });
  assert.equal(selectEditorItem(store.getState(), editorId, "projects", second), other);
  assert.equal(selectEditorSectionIds(store.getState(), editorId, "projects"), ids);
  assert.equal(read().education, before.education);
});

test("invalid dynamic operations do not dirty editor", () => {
  const { commands, version } = setup();
  commands.addSectionItem("skills");
  commands.updateSectionItem("projects", "missing", { title: "x" });
  commands.deleteSectionItem("projects", "missing");
  commands.reorderSectionItems("projects", -1, 0);
  assert.equal(version(), 0);
});

test("add guard reads latest count and enforces section limits", () => {
  const { commands, read } = setup();
  for (let i = 0; i < FORM_LIMITS.education; i++) assert.ok(commands.addSectionItem("education"));
  assert.equal(commands.addSectionItem("education"), null);
  assert.equal(read().education.length, FORM_LIMITS.education);
});

test("skills trim, deduplicate and enforce canonical limits", () => {
  const { commands, read } = setup();
  commands.addSkill("technical", " React ");
  commands.addSkill("technical", "React");
  assert.deepEqual(read().skills.technical, ["React"]);
  commands.updateSkills("technical", Array.from({ length: 40 }, (_, i) => `Skill ${i}`));
  assert.equal(read().skills.technical.length, FORM_LIMITS.skillsPerCategory);
  commands.removeSkill("technical", "Skill 0");
  assert.equal(read().skills.technical.includes("Skill 0"), false);
});

test("template/customization and section layout retain existing behavior", () => {
  const { commands, read } = setup();
  commands.setTemplate("modern", { useRecommendedSettings: true });
  assert.equal(read().template, "modern");
  commands.updateCustomization({ fontSize: 13 });
  assert.equal(read().customization.fontSize, 13);
  commands.toggleSectionVisibility("personalInfo");
  assert.ok(!read().hiddenSections.includes("personalInfo"));
  commands.toggleSectionVisibility("education");
  assert.ok(read().hiddenSections.includes("education"));
  commands.setResumeType("experienced");
  assert.deepEqual(read().sectionOrder, getDefaultSectionOrder("experienced"));
  commands.resetResumeDesign();
  assert.deepEqual(read().hiddenSections, []);
  assert.equal(read().template, "modern");
});

test("cloud clear, demo and reset preserve target resume id and title", () => {
  const { commands, read } = setup();
  commands.setResumeTitle("Owned Resume");
  const id = read().id;
  commands.setTemplate("modern");
  commands.fillDemoContent();
  assert.ok(read().personalInfo.fullName);
  commands.clearResumeContent();
  assert.equal(read().personalInfo.fullName, "");
  assert.equal(read().template, "modern");
  commands.resetResume();
  assert.equal(read().id, id);
  assert.equal(read().title, "Owned Resume");
});

test("cloud load rejects a different resume identity", () => {
  const { commands, read } = setup();
  const before = read();
  assert.equal(commands.loadResume(createDefaultResume()), false);
  assert.equal(read(), before);
});

test("legacy updater and reset sentinel remain compatible", () => {
  const { commands, read } = setup();
  const id = read().id;
  commands.setResumeData((old) => ({
    ...old,
    personalInfo: { ...old.personalInfo, fullName: "Legacy User" },
  }));
  assert.equal(toLegacyResume(read()).personalInfo.fullName, "Legacy User");
  commands.setResumeData(defaultResumeData);
  assert.equal(read().id, id);
  assert.equal(read().personalInfo.fullName, "");
});

test("AI approvals update only selected, applicable targets", () => {
  const { commands, read } = setup();
  const first = commands.addSectionItem("projects", { description: "Original" });
  const second = commands.addSectionItem("projects", { description: "Second" });
  const suggestions = [
    { id: "one", section: "projects", itemId: first, field: "description", originalText: "Original", suggestedText: "Approved improvement" },
    { id: "two", section: "projects", itemId: second, field: "description", originalText: "Second", suggestedText: "Unapproved" },
  ];
  const other = read().projects[1];
  commands.applyAISuggestions(read().id, suggestions, ["one"]);
  assert.equal(read().projects[0].description, "Approved improvement");
  assert.equal(read().projects[1], other);
  commands.applyAISuggestions(read().id, suggestions, ["one"]);
  assert.equal(read().projects[0].description, "Approved improvement");
});

test("stale original AI text and wrong resume id are ignored", () => {
  const { commands, read, version } = setup();
  commands.updateSummary("Current");
  const suggestion = { id: "one", section: "summary", field: "summary", originalText: "Old", suggestedText: "New" };
  const v = version();
  commands.applyAISuggestions(read().id, [suggestion], ["one"]);
  commands.applyAISuggestions("wrong", [{ ...suggestion, originalText: "Current" }], ["one"]);
  assert.equal(read().summary, "Current");
  assert.equal(version(), v);
});

test("save acknowledgment does not recreate canonical resume", () => {
  const { commands, read, dirty } = setup();
  commands.updateSummary("Edited");
  const saved = read();
  assert.equal(dirty(), true);
  assert.ok(commands.markSaved(saved));
  assert.equal(dirty(), false);
  assert.equal(read(), saved);
});

test("stale save acknowledgment cannot mark a newer edit clean", () => {
  const { commands, read, dirty, store, editorId } = setup();
  commands.updateSummary("First");
  const old = read();
  commands.updateSummary("Second");
  assert.equal(commands.markSaved(old), false);
  store.dispatch(editorSaved({ editorId, version: 1 }));
  assert.equal(dirty(), true);
  commands.markSaved(read());
  assert.equal(dirty(), false);
});

test("independent editor instances cannot modify each other", () => {
  const { store, commands, open, read } = setup();
  open("other", createDefaultResume());
  const other = createEditorCommands(store, "other", () => "a");
  other.updateSummary("Other");
  commands.updateSummary("First");
  assert.equal(read().summary, "First");
  assert.equal(selectEditorField(store.getState(), "other", "summary"), "Other");
});

test("logout/session recheck purges cloud editor data but keeps local draft", () => {
  const { store, commands, open, read } = setup();
  open("local", createDefaultResume(), "local");
  store.dispatch({ type: "auth/sessionChecking" });
  assert.equal(read(), null);
  assert.equal(commands.updateSummary("stale"), false);
  assert.ok(selectEditor(store.getState(), "local"));
});

test("same account with newer epoch rejects stale editor callbacks", () => {
  const { commands, switchScope, read } = setup();
  switchScope("a", 9);
  const before = read();
  assert.equal(commands.updateSummary("stale"), false);
  assert.equal(read(), before);
});

test("closed editor rejects stale commands and is removed from Redux", () => {
  const { commands, store, editorId, read } = setup();
  store.dispatch(editorClosed(editorId));
  assert.equal(read(), null);
  assert.equal(commands.addSectionItem("education"), null);
});

test("local editor still supports load and reset identity", () => {
  const { commands, read } = setup({ cloud: false });
  const next = createDefaultResume();
  commands.loadResume(next);
  assert.equal(read().id, next.id);
  commands.resetResume();
  assert.notEqual(read().id, next.id);
});

test("editor payload remains canonical for existing backend and PDF consumers", () => {
  const { commands, read, store, editorId } = setup();
  commands.addSectionItem("projects", { title: "Portfolio" });
  const resume = read();
  const payload = getEditorPayload(resume);
  assert.ok(Array.isArray(payload.projects));
  assert.equal(payload.projects[0].title, "Portfolio");
  assert.equal(Object.hasOwn(payload, "editVersion"), false);
  assert.equal(Object.hasOwn(payload, "editors"), false);
  assert.equal(selectEditorSectionItems(store.getState(), editorId, "projects"), resume.projects);
});
