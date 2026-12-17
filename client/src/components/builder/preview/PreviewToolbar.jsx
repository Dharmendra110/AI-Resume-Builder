import { Minus, Plus, Scan, Maximize2, Minimize2 } from "lucide-react";

const controlClass =
  "flex size-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";

const PreviewToolbar = ({ zoomControls, expanded, onToggleExpanded }) => {
  const {
    zoom,
    zoomIn,
    zoomOut,
    resetZoom,
    fitToWidth,
    canZoomIn,
    canZoomOut,
    fitWidth,
  } = zoomControls;

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-center gap-1 border-t border-slate-200 bg-white px-2 py-2">
      {/* Zoom Out */}

      <button
        type="button"
        title="Zoom out"
        aria-label="Zoom out"
        disabled={!canZoomOut}
        onClick={zoomOut}
        className={controlClass}
      >
        <Minus size={18} />
      </button>

      {/* Zoom Percentage */}

      <button
        type="button"
        title="Reset zoom to 100%"
        aria-label="Reset zoom to 100 percent"
        onClick={resetZoom}
        className="min-w-14 rounded-lg px-2 py-2 text-xs font-semibold tabular-nums text-slate-700 hover:bg-slate-100"
      >
        {zoom}%
      </button>

      {/* Zoom In */}

      <button
        type="button"
        title="Zoom in"
        aria-label="Zoom in"
        disabled={!canZoomIn}
        onClick={zoomIn}
        className={controlClass}
      >
        <Plus size={18} />
      </button>

      <div aria-hidden="true" className="mx-1 h-5 w-px bg-slate-200" />

      {/* Fit Width */}

      <button
        type="button"
        title="Fit to width"
        aria-label="Fit preview to width"
        aria-pressed={fitWidth}
        onClick={fitToWidth}
        className={`${controlClass} ${
          fitWidth ? "bg-indigo-50 text-indigo-600" : ""
        }`}
      >
        <Scan size={18} />
      </button>

      {/* Expanded Preview */}

      <button
        type="button"
        title={expanded ? "Exit expanded preview" : "Expand preview"}
        aria-label={expanded ? "Exit expanded preview" : "Expand preview"}
        onClick={onToggleExpanded}
        className={controlClass}
      >
        {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
      </button>
    </div>
  );
};

export default PreviewToolbar;
