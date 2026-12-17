import {
  Sparkles,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Check,
} from "lucide-react";

import Modal from "../common/Modal.jsx";

import Button from "../common/Button.jsx";

import AIProviderBadge from "./AIProviderBadge.jsx";

const AIImprovementModal = ({
  open,
  improvement,
  currentText,
  maxLength = 6000,
  onClose,

  onApply,
}) => {
  const {
    status,
    originalText,
    improvedText,
    meta,
    error,
    errorCode,
    retry,
    cancel,
  } = improvement;

  const loading = status === "loading";

  const successful = status === "success";

  const sourceChanged = successful && currentText !== originalText;

  const tooLong = (improvedText?.length ?? 0) > maxLength;

  function handleClose() {
    if (loading) {
      cancel();
    }

    onClose();
  }

  function handleApply() {
    if (!successful || sourceChanged || tooLong || !improvedText) {
      return;
    }

    onApply(improvedText);
  }

  const retryDisabled =
    errorCode === "AI_QUOTA_EXCEEDED" || errorCode === "AI_CONTENT_BLOCKED";

  return (
    <Modal
      open={open}
      size="xl"
      title="Improve with AI"
      description="Review the suggested changes before applying them."
      onClose={handleClose}
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            {loading ? "Cancel Request" : "Discard"}
          </Button>

          {successful && (
            <Button
              leftIcon={<Check size={16} />}
              disabled={sourceChanged || tooLong}
              onClick={handleApply}
            >
              Apply Suggestion
            </Button>
          )}

          {(status === "error" || status === "cancelled") && (
            <Button
              leftIcon={<RefreshCw size={16} />}
              disabled={retryDisabled}
              onClick={retry}
            >
              Try Again
            </Button>
          )}
        </>
      }
    >
      {loading && (
        <div
          role="status"
          className="flex min-h-56 flex-col items-center justify-center space-y-4"
        >
          <div className="grid size-16 place-items-center rounded-2xl bg-indigo-50">
            <LoaderCircle size={32} className="animate-spin text-indigo-600" />
          </div>

          <h3 className="font-semibold">Improving your resume text...</h3>

          <p className="max-w-sm text-center text-sm text-slate-500">
            The AI engine may use a configured fallback provider if the primary
            provider is unavailable.
          </p>
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-red-100 bg-red-50 p-4 text-red-700"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle size={18} />
            Unable to generate suggestion
          </div>

          <p className="text-sm">{error}</p>
        </div>
      )}

      {status === "cancelled" && (
        <p role="status" className="py-8 text-center text-sm text-slate-500">
          AI request cancelled.
        </p>
      )}

      {successful && (
        <div className="space-y-5">
          <AIProviderBadge meta={meta} />

          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Original Text
              </h3>

              <p className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                {originalText}
              </p>
            </section>

            <section className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                <Sparkles size={14} />
                AI Suggestion
              </h3>

              <p className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-800">
                {improvedText}
              </p>
            </section>
          </div>

          {sourceChanged && (
            <p
              role="alert"
              className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
            >
              The original text changed during generation. Generate a new
              suggestion before applying it.
            </p>
          )}

          {tooLong && (
            <p
              role="alert"
              className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
            >
              AI suggestion exceeds {maxLength} characters. Generate a shorter
              suggestion before applying.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            {Number.isFinite(meta?.durationMs) && (
              <span>Response: {(meta.durationMs / 1000).toFixed(1)}s</span>
            )}

            {meta?.quota && (
              <span>
                {meta.quota.remaining} of {meta.quota.limit} daily requests
                remaining
              </span>
            )}
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            AI suggestions can contain errors or unsupported claims. Review all
            changes before applying.
          </p>
        </div>
      )}
    </Modal>
  );
};

export default AIImprovementModal;
