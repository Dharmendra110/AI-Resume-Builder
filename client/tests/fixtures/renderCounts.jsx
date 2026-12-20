import assert from "node:assert/strict";
import { act, useState } from "react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { JSDOM } from "jsdom";
import Before from "./RepeatableSectionBefore.jsx";
import After from "../../src/components/builder/fields/RepeatableSection.jsx";
import reducer, { editorOpened } from "../../src/features/editor/resumeEditorSlice.js";
import { createDefaultResume, createProject } from "../../src/constants/defaultResume.js";
import { createEditorCommands } from "../../src/features/editor/editorCommands.js";
import { EditorScopeContext } from "../../src/features/editor/editorScopeContext.js";
import useCommittedCallback from "../../src/hooks/useCommittedCallback.js";

const dom = new JSDOM('<div id="root"></div>', { url: "http://localhost/" });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import("react-dom/client");

async function measure(Component) {
  const resume = createDefaultResume();
  resume.projects = Array.from({ length: 5 }, (_, i) => ({ ...createProject(), title: `Project ${i + 1}` }));
  const store = configureStore({ reducer: { resumeEditor: reducer } });
  store.dispatch(editorOpened({ editorId: "e", persistence: "local", resume }));
  const commands = createEditorCommands(store, "e");
  const scope = { editorId: "e", persistence: "local" };
  const host = document.getElementById("root");
  const root = createRoot(host);
  let renders = 0;
  const renderItem = (item) => { renders += 1; return <span data-item={item.id}>{item.title}</span>; };
  const getSubtitle = (item) => item.title;
  await act(async () => root.render(<Provider store={store}><EditorScopeContext.Provider value={scope}>
    <Component section="projects" itemLabel="Project" emptyTitle="Empty" emptyDescription="Add a project"
      renderItem={renderItem} getSubtitle={getSubtitle} />
  </EditorScopeContext.Provider></Provider>));
  const mount = renders;
  renders = 0;
  await act(async () => commands.updateSectionItem("projects", resume.projects[0].id, { title: "Changed" }));
  const edit = renders;
  assert.equal(host.querySelector(`[data-item="${resume.projects[0].id}"]`).textContent, "Changed");
  renders = 0;
  await act(async () => commands.updateSummary("Unrelated summary"));
  const unrelated = renders;
  await act(async () => commands.reorderSectionItems("projects", 0, 1));
  assert.equal(host.querySelector("[data-item]").textContent, "Project 2");
  await act(async () => commands.deleteSectionItem("projects", resume.projects[0].id));
  assert.equal(host.querySelectorAll("[data-item]").length, 4);
  await act(async () => root.unmount());
  return { mount, edit, unrelated };
}

const before = await measure(Before);
const after = await measure(After);
assert.deepEqual(before, { mount: 5, edit: 5, unrelated: 0 });
assert.deepEqual(after, { mount: 5, edit: 1, unrelated: 0 });
console.table({ before, after });

let handler, setValue;
function CallbackProbe() {
  const [value, update] = useState(0);
  setValue = update;
  handler = useCommittedCallback(() => value);
  return null;
}
const root = createRoot(document.getElementById("root"));
await act(async () => root.render(<CallbackProbe />));
const first = handler;
await act(async () => setValue(2));
assert.equal(handler, first);
assert.equal(first(), 2);
await act(async () => root.unmount());
dom.window.close();
console.log("React DOM render isolation, reorder/delete and latest committed callback verified.");
