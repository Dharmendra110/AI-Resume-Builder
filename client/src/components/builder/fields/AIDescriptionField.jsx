import { lazy, Suspense, useEffect, useState } from "react";

import { Sparkles } from "lucide-react";

import Button from "../../common/Button.jsx";

import { useEditorField } from "../../../hooks/useEditorState.js";

import useAIImprovement from "../../../hooks/useAIImprovement.js";

import { getAIProvidersAPI } from "../../../services/aiService.js";

import FeatureLoadBoundary from "../../common/FeatureLoadBoundary.jsx";
import Loader from "../../common/Loader.jsx";

import { formatProviderSequence } from "../../../constants/aiProviders.js";

const AIImprovementModal = lazy(
  () => import("../../ai/AIImprovementModal.jsx"),
);

const AIDescriptionField = ({
  label = "Description",

  value = "",

  onChange,

  section = "projects",

  maxLength = 6000,

  placeholder = "Describe your experience...",

  error,
}) => {
  const resumeId = useEditorField("id");
  const resumeType = useEditorField("resumeType");

  const improvement = useAIImprovement();

  const [open, setOpen] = useState(false);

  const [providers, setProviders] = useState([]);

  // Fetch options only when the user
  // explicitly opens the AI configuration.

  const [showOptions, setShowOptions] = useState(false);

  useEffect(() => {
    if (!showOptions) return;

    const controller = new AbortController();

    getAIProvidersAPI({
      signal: controller.signal,
    })
      .then(setProviders)

      .catch(() => {
        // Auto mode remains available.
      });

    return () => {
      controller.abort();
    };
  }, [showOptions]);

  function handleGenerate() {
    setOpen(true);

    improvement.generate({
      section,

      text: value,

      resumeType: resumeType,

      resumeId: resumeId,

      provider: "auto",
    });
  }

  function handleClose() {
    improvement.reset();

    setOpen(false);
  }

  function handleApply(text) {
    if (text.length > maxLength) {
      return;
    }

    onChange(text);

    handleClose();
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-slate-700">{label}</label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowOptions((v) => !v)}
            className="text-xs font-medium text-slate-500"
          >
            AI Options
          </button>

          <Button
            size="sm"
            variant="outline"
            leftIcon={<Sparkles size={14} />}
            disabled={value.trim().length < 10 || improvement.loading}
            onClick={handleGenerate}
          >
            Improve with AI
          </Button>
        </div>
      </div>

      {showOptions && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-700">
            Automatic AI Selection
          </p>

          <p className="break-words text-xs leading-relaxed text-slate-500">
            {providers.length
              ? formatProviderSequence(providers)
              : "Configured Gemini and Ollama models"}
          </p>

          <p className="text-xs leading-relaxed text-slate-500">
            If one model is unavailable, the next eligible model is tried
            automatically.
          </p>
        </div>
      )}

      <textarea
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        aria-invalid={Boolean(error)}
        rows={5}
        className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          AI may send this text to configured cloud providers.
        </p>

        <span className="shrink-0 text-xs text-slate-400">
          {value.length}/{maxLength}
        </span>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {open && (
        <FeatureLoadBoundary
          fallback={
            <div role="alert" className="rounded-xl border p-3">
              <p>
                AI preview could not load. Close and reload the page to retry.
              </p>
              <Button onClick={handleClose}>Close</Button>
            </div>
          }
        >
          <Suspense
            fallback={
              <div>
                <Loader message="Loading AI review..." />
                <Button onClick={handleClose}>Cancel Request</Button>
              </div>
            }
          >
            <AIImprovementModal
              open={open}
              improvement={improvement}
              currentText={value}
              maxLength={maxLength}
              onClose={handleClose}
              onApply={handleApply}
            />
          </Suspense>
        </FeatureLoadBoundary>
      )}
    </div>
  );
};

export default AIDescriptionField;
