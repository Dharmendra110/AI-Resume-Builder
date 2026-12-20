import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import ResumeRenderer from "../../src/components/resume/ResumeRenderer.jsx";
import { createDefaultResume, createProject } from "../../src/constants/defaultResume.js";
import { paginateResumeDOM as before } from "./domPaginationBefore.js";
import { paginateResumeDOM as after, paginateResumeDOMAsync, isPageFitting } from "../../src/utils/domPagination.js";
import { waitForResumeFonts } from "../../src/utils/fontUtils.js";
import "../../src/index.css";
import "../../src/styles/pagination.css";

const root = createRoot(document.querySelector("#source"));
const stage = document.querySelector("#stage");

function makeResume(template, long) {
  const resume = createDefaultResume("fresher");
  return {
    ...resume, template,
    personalInfo: { ...resume.personalInfo, fullName: "Alex Johnson", email: "alex@example.com" },
    summary: "Software developer experienced in React and Node.js.",
    skills: { technical: ["React", "JavaScript"], soft: ["Communication"], tools: ["Git"] },
    projects: Array.from({ length: long ? 8 : 1 }, (_, index) => ({
      ...createProject(),
      title: `Example Project ${index + 1}`,
      technologies: ["React", "Node.js"],
      description: Array.from({ length: long ? 20 : 2 }, (_, bullet) =>
        `Project ${index + 1} contribution ${bullet + 1}: Developed reusable application components with React and integrated REST API functionality.`,
      ).join("\n"),
    })),
    customization: long ? { ...resume.customization, fontSize: 13, lineHeight: 1.8, pageMargin: 20 } : resume.customization,
  };
}

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

window.runPaginationBenchmark = async ({ template, long, runs = 5 }) => {
  const resume = makeResume(template, long);
  flushSync(() => root.render(<ResumeRenderer resume={resume} />));
  const source = document.querySelector("[data-resume-document]");
  await waitForResumeFonts(document, resume.customization.fontFamily, source.textContent);
  const oldTimes = [];
  const newTimes = [];
  const asyncTimes = [];
  let pageCount = 0;

  async function measure(engine) {
    stage.replaceChildren();
    const start = performance.now();
    const result = engine(source, stage);
    const pages = result instanceof Promise ? await result : result;
    const elapsed = performance.now() - start;
    if (pages.some((page) => !isPageFitting(page) ||
        Math.abs(page.offsetWidth - 793.7) > 2 ||
        Math.abs(page.offsetHeight - 1122.52) > 2)) {
      throw new Error("Page overflow or A4 dimensions changed");
    }
    return { elapsed, html: pages.map((p) => p.outerHTML) };
  }

  // Warm up both engines; do not include this in reported timings.
  await measure(before);
  await measure(after);
  for (let run = 0; run < runs; run++) {
    // Alternate order to reduce systematic warm-cache bias.
    let old, next;
    if (run % 2 === 0) {
      old = await measure(before);
      next = await measure(after);
    } else {
      next = await measure(after);
      old = await measure(before);
    }
    const scheduled = await measure(paginateResumeDOMAsync);
    if (JSON.stringify(old.html) !== JSON.stringify(next.html) ||
        JSON.stringify(old.html) !== JSON.stringify(scheduled.html)) {
      throw new Error("Pagination output changed compared to Phase 7");
    }
    pageCount = old.html.length;
    oldTimes.push(old.elapsed);
    newTimes.push(next.elapsed);
    asyncTimes.push(scheduled.elapsed);
  }
  stage.replaceChildren();
  return {
    template, size: long ? "long" : "short", runs, pageCount,
    beforeMs: median(oldTimes), afterSyncMs: median(newTimes),
    afterScheduledWallMs: median(asyncTimes),
  };
};
