import { PRINT_CONFIG } from "../constants/print.js";

export async function waitForResumeFonts(
  doc = document,

  fontFamily = "Arial",

  sampleText = "Resume",

  { signal } = {},
) {
  signal?.throwIfAborted();

  if (!doc.fonts) {
    return;
  }

  const fontRequests = [400, 500, 600, 700].map((weight) =>
    doc.fonts.load(
      `${weight} 12pt "${fontFamily}"`,

      sampleText || "Resume",
    ),
  );

  let timeoutId;

  let abortHandler;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Resume fonts could not be prepared in time."));
    }, PRINT_CONFIG.fontTimeoutMs);
  });

  const cancellationPromise = new Promise((_, reject) => {
    if (!signal) return;

    abortHandler = () => {
      reject(
        signal.reason ||
          new DOMException("Font preparation cancelled.", "AbortError"),
      );
    };

    signal.addEventListener("abort", abortHandler, { once: true });

    if (signal.aborted) {
      abortHandler();
    }
  });

  try {
    await Promise.race([
      (async () => {
        await Promise.all(fontRequests);

        await doc.fonts.ready;
      })(),

      timeoutPromise,

      cancellationPromise,
    ]);

    signal?.throwIfAborted();
  } finally {
    clearTimeout(timeoutId);

    if (signal && abortHandler) {
      signal.removeEventListener("abort", abortHandler);
    }
  }
}
