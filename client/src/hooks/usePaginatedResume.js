import { useEffect } from "react";

import { paginateResumeDOM } from "../utils/domPagination.js";

import { waitForResumeFonts } from "../utils/fontUtils.js";

import { sanitizeCustomization } from "../utils/customizationUtils.js";

const usePaginatedResume = ({
  resume,

  sourceRef,

  stageRef,

  outputRef,

  onStatusChange,
}) => {
  useEffect(() => {
    const sourceWrapper = sourceRef.current;

    const stage = stageRef.current;

    const output = outputRef.current;

    if (!sourceWrapper || !stage || !output) {
      return;
    }

    const controller = new AbortController();

    const { signal } = controller;

    const settings = sanitizeCustomization(resume.customization);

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

    async function preparePages() {
      publish("preparing");

      output.replaceChildren();

      stage.replaceChildren();

      try {
        const source = sourceWrapper.querySelector("[data-resume-document]");

        if (!source) {
          throw new Error("Resume renderer is unavailable.");
        }

        await waitForResumeFonts(
          source.ownerDocument,

          settings.fontFamily,

          source.textContent || "Resume",

          { signal },
        );

        signal.throwIfAborted();

        const pages = paginateResumeDOM(source, stage);

        signal.throwIfAborted();

        if (!pages.length) {
          throw new Error("No resume pages were generated.");
        }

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

        publish("ready", pages.length);
      } catch (error) {
        if (signal.aborted) return;

        output.replaceChildren();

        stage.replaceChildren();

        publish(
          "error",
          0,

          error.message || "Unable to paginate resume.",
        );
      }
    }

    // Avoid re-running expensive DOM
    // pagination after every keystroke.

    const timerId = setTimeout(preparePages, 120);

    publish("preparing");

    return () => {
      controller.abort();

      clearTimeout(timerId);

      stage.replaceChildren();

      output.replaceChildren();

      output.dataset.paginationStatus = "preparing";

      output.dataset.pageCount = "0";
    };
  }, [resume, sourceRef, stageRef, outputRef, onStatusChange]);
};

export default usePaginatedResume;
