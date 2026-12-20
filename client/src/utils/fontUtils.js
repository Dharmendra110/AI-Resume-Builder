import { PRINT_CONFIG } from "../constants/print.js";

// One bounded cache per FontFaceSet, never shared across print iframes.
const fontCaches = new WeakMap();
const weights = [400, 500, 600, 700];
const MAX_ENTRIES = 16;

function getCache(fonts) {
  let cache = fontCaches.get(fonts);
  if (!cache) {
    cache = { ready: new Map(), generation: 0 };
    const invalidate = () => {
      cache.ready.clear();
      cache.generation += 1;
    };
    fonts.addEventListener?.("loading", invalidate);
    fonts.addEventListener?.("loadingdone", invalidate);
    fonts.addEventListener?.("loadingerror", invalidate);
    fontCaches.set(fonts, cache);
  }
  return cache;
}

export function getFontGeneration(doc) {
  return doc.fonts ? getCache(doc.fonts).generation : 0;
}

export async function waitForResumeFonts(
  doc = document,
  fontFamily = "Arial",
  sampleText = "Resume",
  { signal } = {},
) {
  signal?.throwIfAborted();
  const fonts = doc.fonts;
  if (!fonts) return;

  // Preserve all Unicode coverage without reloading identical glyph sets.
  const glyphs = [...new Set(sampleText || "Resume")].sort().join("");
  const descriptors = weights.map((weight) => `${weight} 12pt "${fontFamily}"`);
  const key = JSON.stringify([fontFamily, glyphs]);
  const cache = getCache(fonts);

  if (
    cache.ready.has(key) &&
    fonts.status === "loaded" &&
    descriptors.every((font) => fonts.check(font, glyphs))
  ) {
    return;
  }

  let timeoutId;
  let abortHandler;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Resume fonts could not be prepared in time."));
    }, PRINT_CONFIG.fontTimeoutMs);
  });
  const cancellationPromise = new Promise((_, reject) => {
    if (!signal) return;
    abortHandler = () =>
      reject(
        signal.reason ??
          new DOMException("Font preparation cancelled.", "AbortError"),
      );
    signal.addEventListener("abort", abortHandler, { once: true });
    if (signal.aborted) abortHandler();
  });

  try {
    await Promise.race([
      (async () => {
        await Promise.all(descriptors.map((font) => fonts.load(font, glyphs)));
        await fonts.ready;
      })(),
      timeoutPromise,
      cancellationPromise,
    ]);
    signal?.throwIfAborted();

    // Never cache rejected, timed-out or cancelled work.
    if (
      fonts.status === "loaded" &&
      descriptors.every((font) => fonts.check(font, glyphs))
    ) {
      if (cache.ready.size >= MAX_ENTRIES) {
        cache.ready.delete(cache.ready.keys().next().value);
      }
      cache.ready.set(key, true);
    }
  } finally {
    clearTimeout(timeoutId);
    if (abortHandler) signal.removeEventListener("abort", abortHandler);
  }
}
