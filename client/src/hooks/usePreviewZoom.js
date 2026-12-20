import { useEffect, useRef, useState } from "react";

import { A4_PAGE } from "../utils/pagination.js";

import { PREVIEW_CONFIG } from "../constants/builder.js";

const { minZoom, maxZoom, zoomStep, defaultZoom } = PREVIEW_CONFIG;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const PREVIEW_PADDING = 32;

const usePreviewZoom = () => {
  const viewportRef = useRef(null);

  const pageRef = useRef(null);

  const [manualZoom, setManualZoom] = useState(defaultZoom);

  const [fitWidth, setFitWidth] = useState(true);

  const [viewportWidth, setViewportWidth] = useState(0);

  const [contentHeight, setContentHeight] = useState(A4_PAGE.heightPx);

  useEffect(() => {
    const viewport = viewportRef.current;

    const page = pageRef.current;

    if (!viewport || !page) {
      return;
    }

    const win = viewport.ownerDocument.defaultView;
    let frame = null;

    function measure() {
      frame = null;
      // Read both geometry values before scheduling React updates.
      const width = viewport.clientWidth;
      const height = page.offsetHeight;

      if (width > 0) setViewportWidth((old) => (old === width ? old : width));
      if (height > 0) {
        const next = Math.max(A4_PAGE.heightPx, height);
        setContentHeight((old) => (old === next ? old : next));
      }
    }

    function scheduleMeasure() {
      if (frame === null) frame = win.requestAnimationFrame(measure);
    }

    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(viewport);
    observer.observe(page);
    scheduleMeasure();

    return () => {
      observer.disconnect();
      if (frame !== null) win.cancelAnimationFrame(frame);
    };
  }, []);

  const availableWidth = Math.max(
    1,

    viewportWidth - PREVIEW_PADDING,
  );

  const fittedZoom =
    viewportWidth > 0
      ? clamp(
          Math.floor((availableWidth / A4_PAGE.widthPx) * 100),

          1,

          100,
        )
      : defaultZoom;

  const zoom = fitWidth ? fittedZoom : manualZoom;

  const scale = zoom / 100;

  function setZoom(value) {
    setFitWidth(false);

    setManualZoom(clamp(value, minZoom, maxZoom));
  }

  return {
    viewportRef,

    pageRef,

    zoom,

    scale,

    fitWidth,

    scaledWidth: A4_PAGE.widthPx * scale,

    scaledHeight: contentHeight * scale,

    zoomIn: () => setZoom(zoom + zoomStep),

    zoomOut: () => setZoom(zoom - zoomStep),

    resetZoom: () => setZoom(100),

    fitToWidth: () => setFitWidth(true),

    canZoomIn: zoom < maxZoom,

    canZoomOut: zoom > minZoom,
  };
};

export default usePreviewZoom;
