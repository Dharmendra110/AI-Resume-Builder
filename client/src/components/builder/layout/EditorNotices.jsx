import { memo } from "react";
const EditorNotices = ({ exportError, clearExportError, saveError, saveStatus, retrySave, backupResume }) => (
  <>
      {exportError && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-red-200 bg-white p-4 shadow-lg"
        >
          <p className="text-sm font-semibold text-red-700">Export Error</p>

          <p className="mt-2 text-xs text-slate-600">{exportError}</p>

          <button
            type="button"
            onClick={clearExportError}
            className="mt-3 text-xs font-semibold text-indigo-600"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Cloud Autosave Error & Conflict Handling */}

      {saveError && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-4 shadow-xl"
        >
          <h3 className="font-semibold text-red-700">
            {saveStatus === "conflict"
              ? "Resume version conflict"
              : "Unable to save resume"}
          </h3>

          <p className="mt-2 text-sm text-slate-600">{saveError}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {/* Download unsaved resume backup */}

            <button
              type="button"
              onClick={backupResume}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium"
            >
              Save Local Backup
            </button>

            {/* Conflict resolution */}

            {saveStatus === "conflict" ? (
              <button
                type="button"
                onClick={() => {
                  const confirmed = window.confirm(
                    "Reloading will discard unsaved editor changes. Continue?",
                  );

                  if (confirmed) {
                    window.location.reload();
                  }
                }}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white"
              >
                Reload Server Version
              </button>
            ) : (
              <button
                type="button"
                onClick={retrySave}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white"
              >
                Retry Save
              </button>
            )}
          </div>
        </div>
      )}
  </>
);
export default memo(EditorNotices);
