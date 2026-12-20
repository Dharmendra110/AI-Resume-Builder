// Yield across frames; a timer prevents a background tab from waiting forever.
export function nextPaginationFrame(win, signal) {
  signal?.throwIfAborted();

  return new Promise((resolve, reject) => {
    let frame;
    let timer;

    function cleanup() {
      if (frame !== undefined) win.cancelAnimationFrame(frame);
      if (timer !== undefined) win.clearTimeout(timer);
      signal?.removeEventListener("abort", cancel);
    }

    function finish() {
      cleanup();
      resolve();
    }

    function cancel() {
      cleanup();
      reject(signal.reason ?? new DOMException("Pagination cancelled.", "AbortError"));
    }

    signal?.addEventListener("abort", cancel, { once: true });
    frame = win.requestAnimationFrame(finish);
    timer = win.setTimeout(finish, 50);
    if (signal?.aborted) cancel();
  });
}

export async function runPaginationSteps(steps, {
  win, signal, budgetMs = 6, now = () => win.performance.now(),
}) {
  try {
    let frameStarted = now();
    while (true) {
      signal?.throwIfAborted();
      const step = steps.next();
      if (step.done) return step.value;
      if (now() - frameStarted >= budgetMs) {
        await nextPaginationFrame(win, signal);
        frameStarted = now();
      }
    }
  } finally {
    steps.return();
  }
}
