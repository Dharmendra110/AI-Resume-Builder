import { getEditorPayload } from "../../services/resumeService.js";
import { sameValue } from "../editor/editorModel.js";
import { measureSync } from "../../performance/performanceMonitor.js";

const BLOCK_CODES = new Set([
  "VERSION_CONFLICT",
  "ACCOUNT_CHANGED",
  "RESUME_NOT_FOUND",
  "AUTH_REQUIRED",
  "INVALID_ACCESS_TOKEN",
]);

export function buildEditorPatch(previous, next) {
  return Object.fromEntries(
    Object.keys(next)
      .filter((key) => !sameValue(previous[key], next[key]))
      .map((key) => [key, next[key]]),
  );
}

function errorMessage(error) {
  const fields = Array.isArray(error?.errors)
    ? error.errors
        .slice(0, 3)
        .map((item) => `${item.field}: ${item.message}`)
        .join("; ")
    : "";
  return [error?.message || "Unable to save resume.", fields]
    .filter(Boolean)
    .join(" ");
}

export function createResumeSaveQueue({
  initialResume,
  initialRevision,
  initialUpdatedAt,
  read,
  write,
  acknowledge,
  onState,
  onRevision = () => {},
  delay = 900,
  maxWait = 5000,
  timeoutMs = 30000,
  now = () => performance.now(),
  setTimer = setTimeout,
  clearTimer = clearTimeout,
}) {
  // All mutation state is scoped to one mounted editor, not global Redux.
  let baseline = measureSync("autosave:serialize", () =>
    getEditorPayload(initialResume),
  );
  let revision = initialRevision;
  let observed = null;
  let dirty = false;
  let firstEditAt = null;
  let lastEditAt = null;
  let timer = null;
  let pending = null;
  let controller = null;
  let stopped = false;
  let blocked = false;
  let failure = null;
  let externalRevision = revision;
  let state = {
    status: "saved",
    error: "",
    revision,
    lastSavedAt: initialUpdatedAt ?? null,
    hasUnsavedChanges: false,
  };

  function update(patch) {
    if (stopped) return;
    const next = { ...state, ...patch };
    if (Object.keys(next).every((key) => Object.is(next[key], state[key])))
      return;
    state = next;
    onState(state);
  }

  function cancelTimer() {
    if (timer !== null) clearTimer(timer);
    timer = null;
  }

  function conflict(message) {
    cancelTimer();
    blocked = true;
    update({
      status: "conflict",
      error: message,
      hasUnsavedChanges: dirty || Boolean(pending),
    });
  }

  function checkExternalRevision() {
    if (externalRevision > revision && !pending) {
      conflict(
        "This resume was updated in another tab. Back up your changes and reload the server version.",
      );
    }
  }

  function schedule() {
    cancelTimer();
    if (stopped || blocked || failure || pending || !dirty) return;
    const time = now();
    const wait = Math.max(
      0,
      Math.min(delay - (time - lastEditAt), maxWait - (time - firstEditAt)),
    );
    timer = setTimer(() => {
      timer = null;
      void run();
    }, wait);
  }

  function observe() {
    if (stopped) return;
    const current = read();
    if (!current) {
      stop();
      return;
    }
    if (
      observed?.version === current.version &&
      observed.resume === current.resume
    )
      return;
    const first = observed === null;
    observed = current;

    // Initial untouched Redux state is already the normalized server snapshot.
    if (first && current.version === 0) return;

    dirty = true;
    const time = now();
    firstEditAt ??= time;
    lastEditAt = time;

    // Validation errors are safe to retry after an edit; ambiguous failures
    // require explicit user retry, never a request storm.
    if (failure?.validation) failure = null;

    if (!blocked && !failure && !pending) {
      update({ status: "unsaved", error: "", hasUnsavedChanges: true });
    } else {
      update({ hasUnsavedChanges: true });
    }
    schedule();
  }

  function settleClean(snapshot) {
    dirty = false;
    firstEditAt = null;
    lastEditAt = null;
    failure = null;
    update({ status: "saved", error: "", hasUnsavedChanges: false });
    acknowledge(snapshot);
  }

  async function writeWithDeadline(patch, expectedRevision, request) {
    const { signal } = request;
    signal.throwIfAborted();
    let abort;
    const cancelled = new Promise((_, reject) => {
      abort = () => reject(signal.reason);
      signal.addEventListener("abort", abort, { once: true });
    });
    const deadline = setTimer(() => {
      request.abort(
        Object.assign(
          new Error(
            "Save timed out. The server may have received the changes. Retry or reload.",
          ),
          { code: "SAVE_TIMEOUT" },
        ),
      );
    }, timeoutMs);

    try {
      return await Promise.race([
        Promise.resolve().then(() => {
          signal.throwIfAborted();
          return write(patch, expectedRevision, signal);
        }),
        cancelled,
      ]);
    } finally {
      clearTimer(deadline);
      signal.removeEventListener("abort", abort);
    }
  }

  async function run({ explicit = false } = {}) {
    cancelTimer();
    if (stopped || blocked || (failure && !explicit)) return false;
    if (pending) return pending;
    const snapshot = read();
    if (!snapshot) {
      stop();
      return false;
    }
    if (!dirty && !failure) return true;

    const payload = measureSync("autosave:serialize", () =>
      getEditorPayload(snapshot.resume),
    );
    const patch = buildEditorPatch(baseline, payload);
    // A lost response might have committed. If the user reverted locally,
    // a revision-checked full save still detects that ambiguous commit.
    const uncertain = failure && !failure.validation;
    if (!Object.keys(patch).length && !uncertain) {
      settleClean(snapshot);
      return true;
    }

    failure = null;
    firstEditAt = null;
    lastEditAt = null;
    const request = new AbortController();
    controller = request;
    update({ status: "saving", error: "", hasUnsavedChanges: true });

    // Defer invocation until pending is assigned, even for synchronous throws.
    pending = Promise.resolve().then(async () => {
      try {
        request.signal.throwIfAborted();
        const saved = await writeWithDeadline(
          Object.keys(patch).length ? patch : payload,
          revision,
          request,
        );
        if (stopped || request.signal.aborted || !read()) return false;
        if (
          !Number.isSafeInteger(saved?.revision) ||
          saved.revision < revision
        ) {
          throw new Error(
            "Invalid revision in save response. Retry or reload.",
          );
        }

        revision = saved.revision;
        baseline = payload;
        update({ revision, lastSavedAt: saved.updatedAt ?? state.lastSavedAt });
        // Broadcast is advisory only. It never advances another tab's revision.
        onRevision(revision);
        const latest = read();
        if (
          latest?.resume === snapshot.resume &&
          latest.version === snapshot.version
        ) {
          settleClean(latest);
        } else {
          dirty = true;
          firstEditAt ??= now();
          lastEditAt ??= now();
          update({ status: "unsaved", hasUnsavedChanges: true });
        }
        return true;
      } catch (error) {
        const timedOut = request.signal.reason?.code === "SAVE_TIMEOUT";
        if (stopped || (request.signal.aborted && !timedOut) || !read())
          return false;
        const reason = timedOut ? request.signal.reason : error;
        dirty = true;
        failure = {
          validation:
            [400, 422].includes(reason?.statusCode) &&
            ["VALIDATION_ERROR", "DATABASE_VALIDATION_ERROR"].includes(
              reason?.code,
            ),
        };
        if (BLOCK_CODES.has(reason?.code)) {
          conflict(errorMessage(reason));
        } else if (failure.validation && read()?.version !== snapshot.version) {
          // A newer edit may already have fixed this known validation error.
          failure = null;
          firstEditAt ??= now();
          lastEditAt ??= now();
          update({ status: "unsaved", error: "", hasUnsavedChanges: true });
        } else {
          update({
            status: "error",
            error: errorMessage(reason),
            hasUnsavedChanges: true,
          });
        }
        return false;
      } finally {
        pending = null;
        controller = null;
        if (!stopped) {
          checkExternalRevision();
          schedule();
        }
      }
    });
    return pending;
  }

  async function flush() {
    cancelTimer();
    if (stopped || blocked) return false;
    // A shared pending promise serializes simultaneous navigation/save calls.
    for (let attempt = 0; attempt < 10; attempt++) {
      if (stopped || blocked) return false;
      if (pending) {
        if (!(await pending)) return false;
      } else {
        if (!dirty && !failure) return true;
        if (!(await run({ explicit: true }))) return false;
      }
    }
    return !stopped && !blocked && !dirty && !failure && !pending;
  }

  function receiveRevision(value) {
    if (stopped || !Number.isSafeInteger(value) || value < 0) return;
    externalRevision = Math.max(externalRevision, value);
    checkExternalRevision();
  }

  function stop() {
    stopped = true;
    cancelTimer();
    controller?.abort();
  }

  return { observe, flush, stop, receiveRevision, getState: () => state };
}
