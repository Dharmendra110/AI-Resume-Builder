import { memo } from "react";
import { History, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

import Button from "../common/Button.jsx";

import { getScorePresentation } from "../../utils/atsUtils.js";

const ATSHistory = ({
  history,
  meta,
  page,
  onPageChange,
  onOpen,
  onRemove,
  activeId,
  loading,
  busy,
  error,
  onReload,
}) => {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <History size={19} className="text-indigo-600" />

        <h2 className="font-bold">Analysis History</h2>
      </div>

      {error && (
        <div role="alert" className="text-sm text-red-600">
          {error}

          <button type="button" onClick={onReload} className="ml-2 underline">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p className="py-6 text-center text-sm text-slate-500">
          Loading history...
        </p>
      ) : !history.length ? (
        <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
          No analyses yet.
        </p>
      ) : (
        history.map((item) => {
          const { color } = getScorePresentation(item.score);

          return (
            <article
              key={item.id}
              className={`flex items-center gap-3 rounded-xl border p-3 ${
                item.id === activeId
                  ? "border-indigo-300 bg-indigo-50/30"
                  : "border-slate-200"
              }`}
            >
              <button
                type="button"
                disabled={busy}
                onClick={() => onOpen(item.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="text-xl font-bold" style={{ color }}>
                  {item.score}
                </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {item.targetRole || "General Analysis"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>

                  <p className="text-xs text-slate-400">
                    Revision {item.resumeRevision}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={busy}
                aria-label="Delete analysis"
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                onClick={() => {
                  if (window.confirm("Delete this ATS analysis?")) {
                    onRemove(item.id);
                  }
                }}
              >
                <Trash2 size={16} />
              </button>
            </article>
          );
        })
      )}

      {meta && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Page {page} of {Math.max(1, meta.totalPages)}
          </span>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1 || loading}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft size={16} />
            </Button>

            <Button
              size="sm"
              variant="outline"
              disabled={page >= meta.totalPages || loading}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
};

export default memo(ATSHistory);
