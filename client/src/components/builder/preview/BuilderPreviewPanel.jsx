import { memo, useDeferredValue } from "react";
import { Eye, FileText, AlertCircle, LoaderCircle } from "lucide-react";

import { useEditorResume } from "../../../hooks/useEditorState.js";

import usePreviewZoom from "../../../hooks/usePreviewZoom.js";

import PaginatedResume from "../../resume/pagination/PaginatedResume.jsx";

import PreviewToolbar from "./PreviewToolbar.jsx";

import { A4_PAGE } from "../../../utils/pagination.js";

const BuilderPreviewPanel = ({
  contentRef,

  pagination,
  onPaginationChange,

  expanded,
  onToggleExpanded,
}) => {
  const resume = useEditorResume();

  const deferredResume = useDeferredValue(resume);

  // Do not defer across document identity changes.
  const previewResume =
    deferredResume?.id === resume.id ? deferredResume : resume;
  const previewIsUpdating = previewResume !== resume;

  const zoomControls = usePreviewZoom();

  const { viewportRef, pageRef, scale, scaledWidth, scaledHeight } =
    zoomControls;

  const ready =
    !previewIsUpdating &&
    pagination.resume === resume &&
    pagination.status === "ready" &&
    pagination.pageCount > 0;

  const failed =
    !previewIsUpdating &&
    pagination.resume === resume &&
    pagination.status === "error";

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col bg-slate-200">
      {/* Preview Header */}

      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:px-4">
        <div className="flex items-center gap-2">
          <Eye size={18} className="shrink-0 text-indigo-600" />

          <h2 className="text-sm font-semibold text-slate-800">Live Preview</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <FileText size={14} className="shrink-0" />

          <span>A4</span>

          {ready && (
            <span>
              · {pagination.pageCount}{" "}
              {pagination.pageCount === 1 ? "page" : "pages"}
            </span>
          )}
        </div>
      </header>

      {/* Preparation Status */}

      {!ready && !failed && (
        <div
          role="status"
          className="flex shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-4 py-2 text-xs text-slate-500"
        >
          <LoaderCircle size={15} className="shrink-0 animate-spin" />

          {previewIsUpdating
            ? "Updating resume preview..."
            : "Preparing resume pages..."}
        </div>
      )}

      {/* Pagination Error */}

      {failed && (
        <div
          role="alert"
          className="flex shrink-0 items-start gap-2 border-b border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />

          <span className="min-w-0 break-words">{pagination.error}</span>
        </div>
      )}

      {/* Scrollable Preview Area */}

      <div
        ref={viewportRef}
        className="builder-scroll min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain"
      >
        {/* Center when page fits.
            Scroll from left when page is wider. */}

        <div
          className="mx-auto box-content p-4"
          style={{
            width: scaledWidth,
          }}
        >
          {/* Screen-only measured wrapper */}

          <div
            className="relative overflow-hidden"
            style={{
              width: scaledWidth,

              height: scaledHeight,
            }}
          >
            <div
              ref={pageRef}
              className="absolute left-0 top-0 origin-top-left"
              style={{
                width: A4_PAGE.widthPx,

                minHeight: A4_PAGE.heightPx,

                transform: `scale(${scale})`,
              }}
            >
              <PaginatedResume
                key={resume.id}
                resume={previewResume}
                contentRef={contentRef}
                onStatusChange={onPaginationChange}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Controls */}

      <PreviewToolbar
        zoomControls={zoomControls}
        expanded={expanded}
        onToggleExpanded={onToggleExpanded}
      />
    </section>
  );
};

export default memo(BuilderPreviewPanel);
