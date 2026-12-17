import { useState } from "react";

import {
  ScanSearch,
  Sparkles,
} from "lucide-react";

import Button
  from "../common/Button.jsx";

import {
  parseSkillInput,
} from "../../utils/atsUtils.js";

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const ATSAnalysisForm = ({
  onAnalyze,
  onCancel,
  loading,
  onInputChange,
}) => {
  const [role, setRole] =
    useState("");

  const [jobDescription, setJobDescription] =
    useState("");

  const [advanced, setAdvanced] =
    useState(false);

  const [required, setRequired] =
    useState("");

  const [preferred, setPreferred] =
    useState("");

  const [keywords, setKeywords] =
    useState("");

  const [includeAI, setIncludeAI] =
    useState(false);

  const [consent, setConsent] =
    useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    if (
      loading ||
      (includeAI && !consent)
    ) {
      return;
    }

    onAnalyze({
      targetRole: role,

      jobDescription,

      includeAI,

      requirements: advanced
        ? {
            requiredSkills:
              parseSkillInput(required),

            preferredSkills:
              parseSkillInput(preferred),

            keywords:
              parseSkillInput(keywords),
          }
        : {},
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={onInputChange}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div>
        <h2 className="text-lg font-bold">
          Analysis Settings
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Analyze your saved resume against
          a target job.
        </p>
      </div>

      <label className="block text-sm font-medium">
        Target Job Role

        <input
          value={role}
          maxLength={150}
          disabled={loading}
          placeholder="MERN Stack Developer"
          className={fieldClass}
          onChange={e =>
            setRole(e.target.value)
          }
        />
      </label>

      <label className="block text-sm font-medium">
        Job Description (Optional)

        <textarea
          value={jobDescription}
          maxLength={15000}
          rows={8}
          disabled={loading}
          className={fieldClass}
          placeholder="Paste the complete job description..."
          onChange={e =>
            setJobDescription(
              e.target.value
            )
          }
        />

        <span className="mt-1 block text-right text-xs text-slate-400">
          {jobDescription.length}/15000
        </span>
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={advanced}
          disabled={loading}
          onChange={e =>
            setAdvanced(e.target.checked)
          }
          className="size-4 accent-indigo-600"
        />

        Manually specify skill requirements
      </label>

      {advanced && (
        <div className="space-y-4 rounded-xl bg-slate-50 p-4">

          <p className="text-xs text-slate-500">
            Separate skills with commas.
            Manual required and preferred lists
            replace automatically detected lists.
          </p>

          <label className="block text-sm">
            Required Skills

            <textarea
              value={required}
              disabled={loading}
              className={fieldClass}
              onChange={e =>
                setRequired(e.target.value)
              }
            />
          </label>

          <label className="block text-sm">
            Preferred Skills

            <textarea
              value={preferred}
              disabled={loading}
              className={fieldClass}
              onChange={e =>
                setPreferred(e.target.value)
              }
            />
          </label>

          <label className="block text-sm">
            Additional Keywords

            <textarea
              value={keywords}
              disabled={loading}
              className={fieldClass}
              onChange={e =>
                setKeywords(e.target.value)
              }
            />
          </label>

        </div>
      )}

      <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">

        <label className="flex items-center gap-2 text-sm font-medium text-indigo-900">

          <input
            type="checkbox"
            checked={includeAI}
            disabled={loading}
            onChange={e =>
              setIncludeAI(
                e.target.checked
              )
            }
            className="size-4 accent-indigo-600"
          />

          <Sparkles size={16}/>

          Include AI Recommendations

        </label>

        <p className="text-xs text-indigo-700">
          Optional AI feedback uses one accepted
          AI job quota. It does not change
          your deterministic score.
        </p>

        {includeAI && (
          <label className="flex items-start gap-2 text-xs text-slate-700">

            <input
              type="checkbox"
              checked={consent}
              disabled={loading}
              onChange={e =>
                setConsent(e.target.checked)
              }
              className="mt-0.5 size-4 accent-indigo-600"
            />

            I understand relevant resume
            information may be sent to configured
            AI providers, including cloud fallback.

          </label>
        )}

      </div>

      <div className="flex flex-wrap gap-3">

        <Button
          type="submit"
          loading={loading}
          disabled={
            loading ||
            (includeAI && !consent)
          }
          leftIcon={<ScanSearch size={17}/>}
        >
          Analyze Resume
        </Button>

        {loading && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
          >
            Cancel
          </Button>
        )}

      </div>
    </form>
  );
};

export default ATSAnalysisForm;