import { useRef, useState, useLayoutEffect } from "react";

import { useReactToPrint } from "react-to-print";

import { PRINT_PAGE_STYLE, EXPORT_MESSAGES } from "../constants/print.js";

import { getResumeFilename } from "../utils/pdfUtils.js";

import { validateResumeExport } from "../utils/exportValidation.js";

import { waitForResumeFonts } from "../utils/fontUtils.js";

import { sanitizeCustomization } from "../utils/customizationUtils.js";

import { isPageFitting } from "../utils/domPagination.js";

const useResumeExport = ({
  resume,

  contentRef,

  pagination,
}) => {
  const [isPrinting, setIsPrinting] = useState(false);

  const [error, setError] = useState("");

  const [review, setReview] = useState(null);

  const printingRef = useRef(false);

  const latestRef = useRef({
    resume,
    pagination,
  });

  useLayoutEffect(() => {
    latestRef.current = {
      resume,
      pagination,
    };
  }, [resume, pagination]);

  // Keep asynchronous print callbacks updated.

  // Keep asynchronous print callbacks updated.

  const ready =
    pagination.resume === resume &&
    pagination.status === "ready" &&
    pagination.pageCount > 0;

  const exportSnapshotRef = useRef(null);

  const finishPrint = () => {
    printingRef.current = false;

    exportSnapshotRef.current = null;

    setIsPrinting(false);
  };

  const handlePrint = useReactToPrint({
    contentRef,

    pageStyle: PRINT_PAGE_STYLE,

    onBeforePrint: async () => {
      const snapshot = exportSnapshotRef.current;

      const output = contentRef.current;

      if (!snapshot || !output) {
        throw new Error("Printable resume is unavailable.");
      }

      const settings = sanitizeCustomization(snapshot.resume.customization);

      await waitForResumeFonts(
        output.ownerDocument,

        settings.fontFamily,

        output.textContent || "Resume",
      );

      const latest = latestRef.current;

      if (
        latest.resume !== snapshot.resume ||
        latest.pagination.resume !== snapshot.resume ||
        latest.pagination.status !== "ready" ||
        output.dataset.paginationStatus !== "ready"
      ) {
        throw new Error("The resume changed during export. Please try again.");
      }

      const pages = Array.from(output.querySelectorAll("[data-resume-page]"));

      if (pages.length !== snapshot.pageCount) {
        throw new Error("The paginated document is incomplete.");
      }

      // Visible preview verification.
      // Hidden mobile preview will be
      // verified in the print iframe.

      if (
        output.offsetWidth > 0 &&
        pages.some((page) => !isPageFitting(page))
      ) {
        throw new Error("Resume page overflow detected.");
      }
    },

    print: async (iframe) => {
      const snapshot = exportSnapshotRef.current;

      const doc = iframe.contentDocument;

      const win = iframe.contentWindow;

      if (!snapshot || !doc || !win || typeof win.print !== "function") {
        throw new Error("Browser printing is unavailable.");
      }

      const settings = sanitizeCustomization(snapshot.resume.customization);

      await waitForResumeFonts(
        doc,

        settings.fontFamily,

        doc.body.textContent || "Resume",
      );

      const pages = Array.from(
        doc.querySelectorAll(".resume-pages > [data-resume-page]"),
      );

      if (pages.length !== snapshot.pageCount) {
        throw new Error("Print document page count changed.");
      }

      if (pages.some((page) => !isPageFitting(page))) {
        throw new Error("Print document contains overflowing content.");
      }

      const previousTitle = document.title;

      try {
        document.title = snapshot.filename;

        doc.title = snapshot.filename;

        win.focus();

        win.print();
      } finally {
        document.title = previousTitle;
      }
    },

    onAfterPrint: finishPrint,

    onPrintError: (_location, printError) => {
      setError(printError.message || EXPORT_MESSAGES.failed);

      finishPrint();
    },
  });

  const startPrint = () => {
    if (printingRef.current || !ready || !contentRef.current) {
      return;
    }

    // Validate again in case the resume changed
    // after opening the validation modal.

    const report = validateResumeExport(resume, {
      pageCount: pagination.pageCount,
    });

    if (!report.valid) {
      setReview({
        report,

        pageCount: pagination.pageCount,

        resume,
      });

      return;
    }

    setReview(null);

    setError("");

    printingRef.current = true;

    setIsPrinting(true);

    exportSnapshotRef.current = {
      resume,

      pageCount: pagination.pageCount,

      filename: getResumeFilename(resume),
    };

    try {
      handlePrint();
    } catch (printError) {
      setError(printError.message || EXPORT_MESSAGES.failed);

      finishPrint();
    }
  };

  const requestExport = () => {
    if (printingRef.current) {
      return;
    }

    setError("");

    if (!ready) {
      setError(pagination.error || EXPORT_MESSAGES.notReady);

      return;
    }

    const report = validateResumeExport(resume, {
      pageCount: pagination.pageCount,
    });

    if (report.errors.length > 0 || report.warnings.length > 0) {
      setReview({
        report,

        resume,

        pageCount: pagination.pageCount,
      });

      return;
    }

    startPrint();
  };

  const confirmExport = () => {
    if (!review || review.resume !== resume) {
      setReview(null);

      setError("The resume has changed. Review the export again.");

      return;
    }

    startPrint();
  };

  return {
    ready,

    isPrinting,

    error,

    review,

    requestExport,

    confirmExport,

    closeReview: () => setReview(null),

    clearError: () => setError(""),
  };
};

export default useResumeExport;
