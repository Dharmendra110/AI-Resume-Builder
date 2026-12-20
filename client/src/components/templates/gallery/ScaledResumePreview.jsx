import { useEffect, useRef, useState } from "react";

import ResumeRenderer from "../../resume/ResumeRenderer.jsx";

import { A4_PAGE } from "../../../utils/pagination.js";

const ScaledResumePreview = ({
  resume,
  templateId,

  firstPageOnly = false,
  interactive = true,

  className = "",
}) => {
  const viewportRef = useRef(null);
  const documentRef = useRef(null);

  const [width, setWidth] = useState(0);

  const [documentHeight, setDocumentHeight] = useState(A4_PAGE.heightPx);

  useEffect(() => {
    const viewport = viewportRef.current;
    const document = documentRef.current;

    if (!viewport || !document) return;

    const measure = () => {
      if (viewport.clientWidth > 0) {
        setWidth(viewport.clientWidth);
      }

      // Thumbnail height is fixed by A4. Measuring the full resume here
      // is unnecessary and can force a synchronous layout.
      if (!firstPageOnly) {
        const measuredHeight = document.offsetHeight;
        if (measuredHeight > 0) {
          setDocumentHeight(Math.max(A4_PAGE.heightPx, measuredHeight));
        }
      }
    };

    const observer = new ResizeObserver(measure);

    observer.observe(viewport);
    if (!firstPageOnly) observer.observe(document);

    measure();

    return () => observer.disconnect();
  }, [firstPageOnly]);

  const scale = Math.min(1, width / A4_PAGE.widthPx);

  const height = firstPageOnly ? A4_PAGE.heightPx : documentHeight;

  return (
    <div ref={viewportRef} className={`w-full min-w-0 ${className}`}>
      <div
        className="relative mx-auto overflow-hidden bg-white shadow-sm"
        style={{
          width: A4_PAGE.widthPx * scale,

          height: height * scale,
        }}
      >
        <div
          ref={documentRef}
          inert={!interactive}
          aria-hidden={interactive ? undefined : true}
          className="absolute left-0 top-0 origin-top-left"
          style={{
            width: A4_PAGE.widthPx,

            transform: `scale(${scale})`,
          }}
        >
          <ResumeRenderer resume={resume} templateId={templateId} />
        </div>
      </div>
    </div>
  );
};

export default ScaledResumePreview;
