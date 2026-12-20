import { memo } from "react";
import { ShieldCheck } from "lucide-react";

import { getScorePresentation } from "../../utils/atsUtils.js";

const ATSScoreCard = ({ analysis, currentRevision }) => {
  const { score, mode, targetRole, engineVersion } = analysis;

  const { label, color } = getScorePresentation(score);

  const radius = 52;

  const circumference = 2 * Math.PI * radius;

  const offset = circumference * (1 - score / 100);

  const outdated =
    Number.isInteger(currentRevision) &&
    currentRevision !== analysis.resumeRevision;

  return (
    <section
      data-testid="ats-score"
      className="rounded-2xl border border-slate-200 bg-white p-6"
    >
      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative size-40 shrink-0">
          <svg
            viewBox="0 0 128 128"
            className="size-full"
            role="img"
            aria-label={`ATS estimate ${score} out of 100`}
          >
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="10"
            />

            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 64 64)"
              className="transition-all duration-500"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold text-slate-900">{score}</span>

            <span className="text-xs text-slate-500">OUT OF 100</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {mode === "job_specific"
              ? "Job-specific compatibility"
              : "General resume quality"}
          </p>

          <h2 className="mt-2 text-2xl font-bold" style={{ color }}>
            {label}
          </h2>

          {targetRole && (
            <p className="mt-2 break-words text-sm text-slate-600">
              Target: {targetRole}
            </p>
          )}

          <p className="mt-2 text-xs text-slate-400">
            Engine v{engineVersion}
            {" · "}
            Resume revision {analysis.resumeRevision}
          </p>
        </div>
      </div>

      {outdated && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
        >
          Your saved resume has changed since this analysis. Analyze again for
          an updated score.
        </p>
      )}

      <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
        <ShieldCheck size={17} className="shrink-0" />

        {analysis.disclaimer}
      </div>
    </section>
  );
};

export default memo(ATSScoreCard);
