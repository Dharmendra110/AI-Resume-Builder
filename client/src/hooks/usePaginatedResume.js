import { useLayoutEffect, useRef } from "react";

import {
  isPageFitting,
  paginateResumeDOMAsync,
} from "../utils/domPagination.js";

import { getFontGeneration, waitForResumeFonts } from "../utils/fontUtils.js";

import { nextPaginationFrame } from "../utils/paginationScheduler.js";

import { sanitizeCustomization } from "../utils/customizationUtils.js";

import { measureAsync } from "../performance/performanceMonitor.js";

const PAGINATION_DEBOUNCE_MS = 120;

const usePaginatedResume = ({
  resume,
  sourceRef,
  stageRef,
  outputRef,
  onStatusChange,
}) => {
  // Only the most recent completed document
  // is cached, per mounted preview.

  const lastResult = useRef(null);

  useLayoutEffect(() => {
    const sourceWrapper = sourceRef.current;

    const stage = stageRef.current;

    const output = outputRef.current;

    if (!sourceWrapper || !stage || !output) return;

    const controller = new AbortController();

    const { signal } = controller;

    const win = output.ownerDocument.defaultView;

    const settings = sanitizeCustomization(resume.customization);

    const started = win.performance.now();

    let fontRestarts = 0;

    // ==========================================
    // RESUME ISOLATION
    // ==========================================

    // Never expose a previous resume's pages
    // when switching documents.

    if (lastResult.current?.id !== resume.id) {
      output.replaceChildren();

      lastResult.current = null;
    }

    // ==========================================
    // PUBLISH PAGINATION STATUS
    // ==========================================

    function publish(status, pageCount = 0, error = "") {
      if (signal.aborted) return;

      output.dataset.paginationStatus = status;

      output.dataset.pageCount = String(pageCount);

      onStatusChange({
        resume,
        status,
        pageCount,
        error,
      });
    }

    // ==========================================
    // PREPARE RESUME PAGES
    // ==========================================

    async function preparePages() {
      try {
        const source = sourceWrapper.querySelector("[data-resume-document]");

        if (!source) {
          throw new Error("Resume renderer is unavailable.");
        }

        // ==========================================
        // WAIT FOR RESUME FONTS
        // ==========================================

        const fontStarted = win.performance.now();

        await waitForResumeFonts(
          source.ownerDocument,

          settings.fontFamily,

          source.textContent || "Resume",

          { signal },
        );

        await nextPaginationFrame(win, signal);

        const fontMs = win.performance.now() - fontStarted;

        const layoutStarted = win.performance.now();

        // ==========================================
        // PAGINATION CACHE
        // ==========================================

        const markup = source.outerHTML;

        const generation = getFontGeneration(source.ownerDocument);

        const previous = lastResult.current;

        const visiblePages = [...output.children];

        // Metadata-only updates can reuse
        // already verified page nodes.
        //
        // On hidden previews or geometry/font
        // changes, measure again.

        const reused =
          previous?.markup === markup &&
          previous.generation === generation &&
          previous.pixelRatio === win.devicePixelRatio &&
          visiblePages.length === previous.pageCount &&
          visiblePages.length > 0 &&
          visiblePages.every(isPageFitting);

        // ==========================================
        // DOM PAGINATION + PERFORMANCE MONITORING
        // ==========================================

        const pages = reused
          ? visiblePages
          : await measureAsync(
              "pagination:dom",

              () => paginateResumeDOMAsync(source, stage, { signal }),
            );

        signal.throwIfAborted();

        if (!pages.length) {
          throw new Error("No resume pages were generated.");
        }

        // ==========================================
        // FONT GENERATION VERIFICATION
        // ==========================================

        // Never publish mixed font metrics
        // from an interrupted measurement.

        if (getFontGeneration(source.ownerDocument) !== generation) {
          stage.replaceChildren();

          if (++fontRestarts > 2) {
            throw new Error(
              "Resume fonts changed repeatedly. Please try again.",
            );
          }

          timerId = win.setTimeout(preparePages, PAGINATION_DEBOUNCE_MS);

          return;
        }

        // ==========================================
        // PUBLISH PHYSICAL RESUME PAGES
        // ==========================================

        if (!reused) {
          const fragment = output.ownerDocument.createDocumentFragment();

          pages.forEach((page, index) => {
            page.dataset.pageNumber = String(index + 1);

            page.setAttribute(
              "aria-label",
              `Resume page ${index + 1} of ${pages.length}`,
            );

            fragment.appendChild(page);
          });

          output.replaceChildren(fragment);
        }

        // ==========================================
        // UPDATE PAGINATION CACHE
        // ==========================================

        lastResult.current = {
          id: resume.id,

          markup,

          generation,

          pixelRatio: win.devicePixelRatio,

          pageCount: pages.length,
        };

        // ==========================================
        // BROWSER PERFORMANCE DIAGNOSTICS
        // ==========================================

        output.dataset.paginationLayoutMs = String(
          win.performance.now() - layoutStarted,
        );

        output.dataset.paginationFontMs = String(fontMs);

        output.dataset.paginationTotalMs = String(
          win.performance.now() - started,
        );

        output.dataset.paginationCacheHit = String(reused);

        // ==========================================
        // PAGINATION COMPLETED
        // ==========================================

        publish("ready", pages.length);
      } catch (error) {
        if (signal.aborted) return;

        output.replaceChildren();

        stage.replaceChildren();

        lastResult.current = null;

        publish("error", 0, error.message || "Unable to paginate resume.");
      }
    }

    // ==========================================
    // RESET PREVIOUS DIAGNOSTICS
    // ==========================================

    delete output.dataset.paginationLayoutMs;

    delete output.dataset.paginationFontMs;

    delete output.dataset.paginationTotalMs;

    delete output.dataset.paginationCacheHit;

    // Mark stale synchronously before paint,
    // but keep the last preview visible.
    //
    // Export checks the exact canonical
    // resume reference AND readiness.

    publish("preparing");

    // ==========================================
    // DEBOUNCED PAGINATION
    // ==========================================

    let timerId = win.setTimeout(preparePages, PAGINATION_DEBOUNCE_MS);

    // ==========================================
    // CLEANUP
    // ==========================================

    return () => {
      controller.abort();

      win.clearTimeout(timerId);

      stage.replaceChildren();

      output.dataset.paginationStatus = "preparing";

      output.dataset.pageCount = "0";
    };
  }, [resume, sourceRef, stageRef, outputRef, onStatusChange]);
};

export default usePaginatedResume;
