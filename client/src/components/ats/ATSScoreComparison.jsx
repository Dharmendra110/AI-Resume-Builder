import { memo, useEffect, useState } from "react";

import { ArrowRight, TrendingUp, TrendingDown, Minus } from "lucide-react";

import { compareATSAPI } from "../../services/atsService.js";

import {
  canCompareAnalyses,
  formatScoreDifference,
} from "../../utils/atsUtils.js";

const ATSScoreComparison = ({ current, history }) => {
  const candidates = history.filter((item) =>
    canCompareAnalyses(item, current),
  );

  const [selectedId, setSelectedId] = useState("");

  const previousId = candidates.some((item) => item.id === selectedId)
    ? selectedId
    : (candidates[0]?.id ?? "");

  const [comparison, setComparison] = useState(null);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const currentId = current.id;

  useEffect(() => {
    if (!previousId) return;

    const controller = new AbortController();

    let active = true;

    async function compare() {
      setLoading(true);
      setError("");
      setComparison(null);

      try {
        const result = await compareATSAPI(previousId, currentId, {
          signal: controller.signal,
        });

        if (active) {
          setComparison(result);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    compare();

    return () => {
      active = false;
      controller.abort();
    };
  }, [previousId, currentId]);

  if (!candidates.length) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Score Comparison</h2>

        <p className="mt-2 text-sm text-slate-500">
          Run another analysis using the same job description and requirements
          to compare scores. Check other history pages for earlier compatible
          analyses.
        </p>
      </section>
    );
  }

  const difference = comparison?.difference ?? 0;

  const TrendIcon =
    difference > 0 ? TrendingUp : difference < 0 ? TrendingDown : Minus;

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">Score Comparison</h2>

      <label className="block text-sm">
        Compare With Previous Analysis
        <select
          value={previousId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm"
        >
          {candidates.map((item) => (
            <option key={item.id} value={item.id}>
              {new Date(item.createdAt).toLocaleString()}
              {" — "}
              {item.score}/100
            </option>
          ))}
        </select>
      </label>

      {loading && (
        <p className="text-sm text-slate-500">Comparing analyses...</p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {comparison && !loading && (
        <>
          <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl bg-slate-50 p-4 sm:gap-6">
            <div className="text-center">
              <p className="text-xs text-slate-500">Previous</p>

              <p className="mt-1 text-3xl font-bold">
                {comparison.previousScore}
              </p>
            </div>

            <ArrowRight className="text-slate-400" size={24} />

            <div className="text-center">
              <p className="text-xs text-slate-500">Current</p>

              <p className="mt-1 text-3xl font-bold">
                {comparison.currentScore}
              </p>
            </div>

            <div
              className={`flex items-center gap-1 text-sm font-semibold ${
                difference >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              <TrendIcon size={18} />

              {formatScoreDifference(difference)}
            </div>
          </div>

          {/* Resume Revision Information */}

          {comparison.previousRevision != null &&
            comparison.currentRevision != null && (
              <p className="text-center text-xs text-slate-500">
                Resume revision {comparison.previousRevision}
                {" → "}
                {comparison.currentRevision}
              </p>
            )}

          {comparison.categories.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 text-sm"
            >
              <span>{item.label}</span>

              <div className="flex items-center gap-2">
                <span className="text-slate-500">
                  {item.previousScore ?? "N/A"}
                </span>

                <ArrowRight size={13} />

                <strong>{item.currentScore ?? "N/A"}</strong>

                <span className="min-w-10 text-right text-slate-500">
                  {formatScoreDifference(item.difference)}
                </span>
              </div>
            </div>
          ))}
        </>
      )}
    </section>
  );
};

export default memo(ATSScoreComparison);
