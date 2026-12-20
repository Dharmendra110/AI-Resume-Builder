import { useCallback, useEffect, useRef } from "react";

import BuilderMobileTabs from "./BuilderMobileTabs.jsx";

const BuilderLayout = ({
  header,
  sidebar,
  editor,
  renderPreview,

  mobileTab,
  onMobileTabChange,

  expanded,
  onExpandedChange,
}) => {
  const previewRef = useRef(null);
  const toggleExpanded = useCallback(
    () => onExpandedChange(!expanded),
    [expanded, onExpandedChange],
  );

  useEffect(() => {
    if (!expanded) return;

    const previousFocus = document.activeElement;

    const frame = requestAnimationFrame(() => {
      previewRef.current?.focus();
    });

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onExpandedChange(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener("keydown", handleKeyDown);

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, [expanded, onExpandedChange]);

  return (
    <div className="builder-workspace flex h-dvh min-h-0 min-w-0 flex-col overflow-hidden bg-slate-50">
      {/* Header */}

      <div inert={expanded} className="shrink-0">
        {header}

        <BuilderMobileTabs activeTab={mobileTab} onChange={onMobileTabChange} />
      </div>

      {/* Main workspace */}

      <main
        data-testid="resume-builder"
        className="
          grid min-h-0 min-w-0 flex-1
          grid-cols-1
          grid-rows-[minmax(0,1fr)]
          overflow-hidden
          xl:grid-cols-[210px_minmax(0,1fr)_minmax(0,1.1fr)]
          2xl:grid-cols-[244px_minmax(0,1fr)_minmax(0,1.15fr)]
        "
      >
        {/* Sidebar */}

        <div
          inert={expanded}
          className={`min-h-0 min-w-0 overflow-hidden ${
            mobileTab === "sections" ? "block" : "hidden xl:block"
          }`}
        >
          {sidebar}
        </div>

        {/* Form / Customization */}

        <div
          inert={expanded}
          className={`min-h-0 min-w-0 overflow-hidden ${
            mobileTab === "editor" ? "block" : "hidden xl:block"
          }`}
        >
          {editor}
        </div>

        {/* Resume Preview */}

        <div
          ref={previewRef}
          tabIndex={expanded ? -1 : undefined}
          aria-label="Resume preview"
          className={
            expanded
              ? "fixed inset-0 z-50 flex min-h-0 min-w-0 flex-col overflow-hidden bg-slate-200 outline-none"
              : `min-h-0 min-w-0 overflow-hidden xl:border-l xl:border-slate-200 ${
                  mobileTab === "preview" ? "block" : "hidden xl:block"
                }`
          }
        >
          {renderPreview({
            expanded,

            onToggleExpanded: toggleExpanded,
          })}
        </div>
      </main>
    </div>
  );
};

export default BuilderLayout;
