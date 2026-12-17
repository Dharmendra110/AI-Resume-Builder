import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  A4_PAGE,
} from "../utils/pagination.js";

import {
  PREVIEW_CONFIG,
} from "../constants/builder.js";

const {
  minZoom,
  maxZoom,
  zoomStep,
  defaultZoom,
} = PREVIEW_CONFIG;

const clamp = (value, min, max) =>
  Math.min(max, Math.max(min, value));

const PREVIEW_PADDING = 32;

const usePreviewZoom = () => {
  const viewportRef = useRef(null);

  const pageRef = useRef(null);

  const [manualZoom, setManualZoom] =
    useState(defaultZoom);

  const [fitWidth, setFitWidth] =
    useState(true);

  const [viewportWidth, setViewportWidth] =
    useState(0);

  const [contentHeight, setContentHeight] =
    useState(A4_PAGE.heightPx);

  useEffect(() => {
    const viewport =
      viewportRef.current;

    const page =
      pageRef.current;

    if (!viewport || !page) {
      return;
    }

    function measure() {
      const width =
        viewport.clientWidth;

      const height =
        page.offsetHeight;

      if (width > 0) {
        setViewportWidth(width);
      }

      if (height > 0) {
        setContentHeight(
          Math.max(
            A4_PAGE.heightPx,
            height
          )
        );
      }
    }

    const observer =
      new ResizeObserver(measure);

    observer.observe(viewport);

    observer.observe(page);

    measure();

    return () => {
      observer.disconnect();
    };

  }, []);

  const availableWidth = Math.max(
    1,

    viewportWidth - PREVIEW_PADDING
  );

  const fittedZoom =
    viewportWidth > 0

      ? clamp(
          Math.floor(
            availableWidth /
            A4_PAGE.widthPx *
            100
          ),

          1,

          100
        )

      : defaultZoom;

  const zoom =
    fitWidth
      ? fittedZoom
      : manualZoom;

  const scale = zoom / 100;

  function setZoom(value) {
    setFitWidth(false);

    setManualZoom(
      clamp(
        value,
        minZoom,
        maxZoom
      )
    );
  }

  return {
    viewportRef,

    pageRef,

    zoom,

    scale,

    fitWidth,

    scaledWidth:
      A4_PAGE.widthPx * scale,

    scaledHeight:
      contentHeight * scale,

    zoomIn: () =>
      setZoom(zoom + zoomStep),

    zoomOut: () =>
      setZoom(zoom - zoomStep),

    resetZoom: () =>
      setZoom(100),

    fitToWidth: () =>
      setFitWidth(true),

    canZoomIn:
      zoom < maxZoom,

    canZoomOut:
      zoom > minZoom,
  };
};

export default usePreviewZoom;