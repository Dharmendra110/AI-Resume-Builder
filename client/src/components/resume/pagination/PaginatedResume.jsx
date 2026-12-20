import { memo, useRef } from "react";

import { createPortal } from "react-dom";

import ResumeRenderer from "../ResumeRenderer.jsx";

import usePaginatedResume from "../../../hooks/usePaginatedResume.js";

import "../../../styles/pagination.css";

const PaginatedResume = ({
  resume,

  contentRef,

  onStatusChange,
}) => {
  const sourceRef = useRef(null);

  const stageRef = useRef(null);

  usePaginatedResume({
    resume,

    sourceRef,

    stageRef,

    outputRef: contentRef,

    onStatusChange,
  });

  return (
    <>
      {/* Visible and printable pages */}

      <div
        ref={contentRef}
        data-testid="resume-print-root"
        className="resume-pages"
        aria-label="Paginated resume"
      />

      {/* Off-screen measurement */}

      {createPortal(
        <div className="resume-measurement-root" aria-hidden="true" inert>
          <div ref={sourceRef}>
            <ResumeRenderer resume={resume} />
          </div>

          <div ref={stageRef} />
        </div>,

        document.body,
      )}
    </>
  );
};

export default memo(PaginatedResume);
