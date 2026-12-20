import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import useNearViewport from "../src/hooks/useNearViewport.js";

test("thumbnail waits for viewport intersection, then retains mounted preview", async () => {
  const dom = new JSDOM("<div id='root'></div>");
  let notify, disconnected = 0, observed = 0, visible;
  class Observer {
    constructor(callback) { notify = callback; }
    observe() { observed++; }
    disconnect() { disconnected++; }
  }
  const globals = { window: dom.window, document: dom.window.document, IntersectionObserver: Observer, IS_REACT_ACT_ENVIRONMENT: true };
  const old = Object.fromEntries(Object.keys(globals).map((key) => [key, globalThis[key]]));
  Object.assign(globalThis, globals);
  const root = createRoot(dom.window.document.querySelector("#root"));

  function Probe() {
    const preview = useNearViewport();
    useLayoutEffect(() => { visible = preview.visible; }, [preview.visible]);
    return createElement("div", { ref: preview.ref });
  }

  try {
    await act(async () => root.render(createElement(Probe)));
    assert.equal(visible, false);
    assert.equal(observed, 1);
    await act(async () => notify([{ isIntersecting: false }]));
    assert.equal(visible, false);
    await act(async () => notify([{ isIntersecting: true }]));
    assert.equal(visible, true);
    assert.ok(disconnected > 0);
    assert.equal(observed, 1);
  } finally {
    await act(async () => root.unmount());
    Object.assign(globalThis, old);
    dom.window.close();
  }
});
