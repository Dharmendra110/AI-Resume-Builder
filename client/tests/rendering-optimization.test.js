import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import reducer, { editorOpened } from "../src/features/editor/resumeEditorSlice.js";
import { createEditorCommands } from "../src/features/editor/editorCommands.js";
import { selectEditorResume, selectEditorSectionIds, selectEditorItem } from "../src/features/editor/resumeEditorSelectors.js";
import { createDefaultResume, createProject, createExperience, createEducation, createCertification, createAchievement, createLanguage } from "../src/constants/defaultResume.js";
import { selectBuilderSections, selectSidebarContentFlags, selectSidebarProgress, selectSkillCategory } from "../src/features/builder/builderSelectors.js";
import { getCompletion } from "../src/utils/dashboardUtils.js";
import { getBuilderSections, hasSectionContent } from "../src/utils/builderUtils.js";
import { DYNAMIC_SECTIONS } from "../src/features/editor/editorModel.js";
import { recordRenderProfile, readRenderProfile, resetRenderProfile } from "../src/components/performance/renderProfile.js";

function fixture(type = "fresher") {
  const resume = createDefaultResume(type);
  resume.projects = [{ ...createProject(), title: "First" }, { ...createProject(), title: "Second" }];
  resume.experience = [createExperience(), createExperience()];
  resume.education = [createEducation(), createEducation()];
  resume.certifications = [createCertification(), createCertification()];
  resume.achievements = [createAchievement(), createAchievement()];
  resume.languages = [createLanguage(), createLanguage()];
  const store = configureStore({ reducer: { resumeEditor: reducer } });
  store.dispatch(editorOpened({ editorId: "e", resume, persistence: "local" }));
  return { store, commands: createEditorCommands(store, "e"), select: (selector, ...args) => selector(store.getState(), "e", ...args) };
}

test("navigation reference survives unrelated editor changes", () => {
  const { select, commands } = fixture();
  const before = select(selectBuilderSections);
  commands.updateSummary("Summary");
  commands.updatePersonalInfo("fullName", "Name");
  commands.updateCustomization({ pageMargin: 17 });
  assert.equal(select(selectBuilderSections), before);
});
test("navigation reflects reorder with canonical semantics", () => {
  const { select, commands } = fixture();
  const before = select(selectBuilderSections);
  commands.reorderSections(1, 2);
  assert.notEqual(select(selectBuilderSections), before);
  assert.deepEqual(select(selectBuilderSections), getBuilderSections(select(selectEditorResume)));
});
test("navigation reflects resume type switch", () => {
  const { select, commands } = fixture();
  commands.setResumeType("experienced");
  assert.deepEqual(select(selectBuilderSections), getBuilderSections(select(selectEditorResume)));
});
test("sidebar flags and completion exactly match existing utilities", () => {
  for (const type of ["fresher", "experienced"]) {
    const { select, commands } = fixture(type);
    commands.updateSummary("Summary");
    commands.updatePersonalInfo("fullName", "Candidate");
    commands.updatePersonalInfo("email", "candidate@example.com");
    commands.updatePersonalInfo("phone", "1234567890");
    const resume = select(selectEditorResume);
    const flags = select(selectSidebarContentFlags);
    for (const key of Object.keys(flags)) assert.equal(flags[key], hasSectionContent(resume, key));
    assert.equal(select(selectSidebarProgress), getCompletion(resume));
  }
});
test("personal info flag requires name, email and phone", () => {
  const { select, commands } = fixture();
  commands.updatePersonalInfo("fullName", "Name");
  assert.equal(select(selectSidebarContentFlags).personalInfo, false);
  commands.updatePersonalInfo("email", "a@example.com");
  commands.updatePersonalInfo("phone", "1234567890");
  assert.equal(select(selectSidebarContentFlags).personalInfo, true);
});
test("content flag reference is stable for nonempty text changes", () => {
  const { select, commands } = fixture();
  commands.updateSummary("First");
  const flags = select(selectSidebarContentFlags);
  const progress = select(selectSidebarProgress);
  commands.updateSummary("Second");
  assert.equal(select(selectSidebarContentFlags), flags);
  assert.equal(select(selectSidebarProgress), progress);
});
test("design only edit preserves sidebar derived values", () => {
  const { select, commands } = fixture();
  const flags = select(selectSidebarContentFlags);
  const progress = select(selectSidebarProgress);
  commands.updateCustomization({ accentColor: "#123456" });
  commands.setTemplate("modern");
  assert.equal(select(selectSidebarContentFlags), flags);
  assert.equal(select(selectSidebarProgress), progress);
});
test("skill category subscriptions isolate different categories", () => {
  const { select, commands } = fixture();
  const soft = select(selectSkillCategory, "soft");
  const tools = select(selectSkillCategory, "tools");
  commands.updateSkills("technical", ["React"]);
  assert.equal(select(selectSkillCategory, "soft"), soft);
  assert.equal(select(selectSkillCategory, "tools"), tools);
  assert.deepEqual(select(selectSkillCategory, "technical"), ["React"]);
});
for (const section of DYNAMIC_SECTIONS) {
  test(`${section}: editing one entity preserves list IDs and sibling reference`, () => {
    const { select, commands } = fixture();
    const ids = select(selectEditorSectionIds, section);
    const sibling = select(selectEditorItem, section, ids[1]);
    const item = select(selectEditorItem, section, ids[0]);
    const key = Object.keys(item).find((key) => key !== "id" && typeof item[key] === "string");
    assert.ok(key);
    commands.updateSectionItem(section, ids[0], { [key]: "Changed" });
    assert.equal(select(selectEditorSectionIds, section), ids);
    assert.equal(select(selectEditorItem, section, ids[1]), sibling);
    assert.notEqual(select(selectEditorItem, section, ids[0]), item);
  });
}
test("reordering updates IDs without replacing entities", () => {
  const { select, commands } = fixture();
  const ids = select(selectEditorSectionIds, "projects");
  const item = select(selectEditorItem, "projects", ids[0]);
  commands.reorderSectionItems("projects", 0, 1);
  assert.deepEqual(select(selectEditorSectionIds, "projects"), [...ids].reverse());
  assert.equal(select(selectEditorItem, "projects", ids[0]), item);
});
test("profile snapshots are detached, resettable and distinguish mount/update", () => {
  resetRenderProfile();
  recordRenderProfile("row:projects", "mount", 2, 3);
  recordRenderProfile("row:projects", "update", 1, 3);
  const stats = readRenderProfile();
  assert.deepEqual(stats["row:projects"], { commits: 2, mounts: 1, updates: 1, actualMs: 3, baseMs: 6 });
  stats["row:projects"].commits = 0;
  assert.equal(readRenderProfile()["row:projects"].commits, 2);
  resetRenderProfile();
  assert.deepEqual(readRenderProfile(), {});
});
