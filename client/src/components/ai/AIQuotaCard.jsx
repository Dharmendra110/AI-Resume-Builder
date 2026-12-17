import { useState, useEffect, useCallback } from "react";

import { Sparkles, RefreshCw } from "lucide-react";
import { AI_QUOTA_EVENT } from "../../services/aiQuotaEvents.js";
import { getAIQuotaAPI } from "../../services/aiService.js";

const AIQuotaCard = () => {
  const [quota, setQuota] = useState(null);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);

  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((v) => v + 1);
  }, []);

  useEffect(() => {
    function refreshQuota() {
      reload();
    }

    window.addEventListener(AI_QUOTA_EVENT, refreshQuota);

    window.addEventListener("focus", refreshQuota);

    return () => {
      window.removeEventListener(AI_QUOTA_EVENT, refreshQuota);

      window.removeEventListener("focus", refreshQuota);
    };
  }, [reload]);

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    async function loadQuota() {
      setLoading(true);
      setError("");

      try {
        const data = await getAIQuotaAPI({
          signal: controller.signal,
        });

        if (active) {
          setQuota(data);
        }
      } catch (err) {
        if (active && !controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadQuota();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadKey]);

  const percentage =
    quota && quota.limit > 0
      ? Math.max(0, Math.min(100, (quota.used / quota.limit) * 100))
      : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <Sparkles size={20} />
          </div>

          <h2 className="font-semibold">Daily AI Usage</h2>
        </div>

        <button
          type="button"
          aria-label="Refresh AI quota"
          disabled={loading}
          onClick={reload}
          className="rounded-lg p-2 text-slate-500"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      ) : quota ? (
        <div className="mt-5 space-y-3">
          <p className="text-3xl font-bold text-slate-900">
            {quota.used}

            <span className="text-lg font-normal text-slate-400">
              /{quota.limit}
            </span>
          </p>

          <div
            role="progressbar"
            aria-label="Daily AI requests used"
            aria-valuemin={0}
            aria-valuemax={quota.limit}
            aria-valuenow={Math.min(quota.used, quota.limit)}
            className="h-2 overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{
                width: `${percentage}%`,
              }}
            />
          </div>
          {quota.remaining === 0 && (
            <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              Daily AI request limit reached. Resume editing and deterministic
              ATS analysis remain available.
            </p>
          )}
          <p className="text-xs text-slate-500">
            Resets at midnight UTC.
            <span className="mt-1 block">
              Local reset time: {new Date(quota.resetAt).toLocaleString()}
            </span>
          </p>
        </div>
      ) : (
        <p role="status" className="mt-4 text-sm text-slate-500">
          Loading AI usage...
        </p>
      )}
    </section>
  );
};

export default AIQuotaCard;
