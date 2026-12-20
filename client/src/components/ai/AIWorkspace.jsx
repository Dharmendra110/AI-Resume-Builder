import useCommittedCallback from "../../hooks/useCommittedCallback.js";
import { memo, useState, useEffect } from "react";

import { Sparkles, LoaderCircle, AlertCircle } from "lucide-react";
import { FORM_LIMITS } from "../../constants/formOptions.js";
import Modal from "../common/Modal.jsx";

import Button from "../common/Button.jsx";

import {
  useEditorResume,
  useEditorCommands,
} from "../../hooks/useEditorState.js";

import useAITask from "../../hooks/useAITask.js";

import { getAIProvidersAPI } from "../../services/aiService.js";

import { JOB_REQUIRED_TASKS } from "../../constants/aiTasks.js";

import AITaskSelector from "./AITaskSelector.jsx";

import AITaskForm from "./AITaskForm.jsx";

import AISuggestionReview from "./AISuggestionReview.jsx";

import AISkillSuggestions from "./AISkillSuggestions.jsx";

import JobAnalysisResult from "./JobAnalysisResult.jsx";

import AIProviderBadge from "./AIProviderBadge.jsx";

const EMPTY_ITEMS = Object.freeze([]);

const DEFAULT_OPTIONS = {
  targetRole: "",

  tone: "professional",

  jobDescription: "",

  section: "projects",

  itemId: "",
};

const AIWorkspace = ({
  open,
  onClose,
  initialTask = "generate_summary",
  initialOptions = {},
}) => {
  const resume = useEditorResume();
  const { addSkill, applyAISuggestions } = useEditorCommands();

  const ai = useAITask();

  const [task, setTask] = useState(initialTask);

  const [options, setOptions] = useState(() => ({
    ...DEFAULT_OPTIONS,
    ...initialOptions,
  }));

  const [providers, setProviders] = useState([]);

  const [validationError, setValidationError] = useState("");

  const [reviewKey, setReviewKey] = useState(0);

  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();

    getAIProvidersAPI({
      signal: controller.signal,
    })
      .then(setProviders)

      .catch(() => {
        // Auto mode is still available.
      });

    return () => {
      controller.abort();
    };
  }, [open]);

  function changeOption(key, value) {
    ai.reset();

    setOptions((previous) => ({
      ...previous,

      [key]: value,

      ...(key === "section" && {
        itemId: "",
      }),
    }));

    setValidationError("");
  }

  function changeTask(value) {
    ai.reset();

    setTask(value);

    setValidationError("");
  }

  function handleClose() {
    ai.reset();

    setConfirmed(false);

    setValidationError("");

    onClose();
  }

  async function handleGenerate() {
    setValidationError("");

    if (!confirmed) {
      setValidationError("Confirm the AI processing notice first.");

      return;
    }

    if (
      JOB_REQUIRED_TASKS.includes(task) &&
      options.jobDescription.trim().length < 50
    ) {
      setValidationError(
        "Enter at least 50 characters of the job description.",
      );

      return;
    }

    if (task === "generate_bullets" && !options.itemId) {
      setValidationError("Select an experience or project record.");

      return;
    }

    const payload = {
      task,

      targetRole: options.targetRole,

      tone: options.tone,

      provider: "auto",
    };

    if (task !== "analyze_job") {
      payload.resume = resume;
    }

    if (["analyze_job", "tailor_resume", "suggest_skills"].includes(task)) {
      payload.jobDescription = options.jobDescription;
    }

    if (task === "generate_bullets") {
      payload.section = options.section;

      payload.itemId = options.itemId;
    }

    const result = await ai.run(payload);

    if (result) {
      setReviewKey((previous) => previous + 1);
    }
  }

  function handleApply(ids) {
    if (!ai.result || ai.result.resumeId !== resume.id) {
      return;
    }

    applyAISuggestions(
      resume.id,

      ai.result.suggestions,

      ids,
    );

    handleClose();
  }

  function handleAddSkill(category, skill) {
    if (ai.result?.resumeId !== resume.id) {
      return;
    }

    const current = resume.skills?.[category];

    if (!Array.isArray(current)) {
      return;
    }

    if (current.length >= FORM_LIMITS.skillsPerCategory) {
      setValidationError("The selected skill category has reached its limit.");

      return;
    }

    addSkill(category, skill);
  }

  const result = ai.result;

  const isTextTask = [
    "generate_summary",
    "generate_bullets",
    "tailor_resume",
  ].includes(result?.task);

  const onTaskChange = useCommittedCallback(changeTask);
  const onOptionChange = useCommittedCallback(changeOption);
  const onApply = useCommittedCallback(handleApply);
  const onAddSkill = useCommittedCallback(handleAddSkill);
  const items =
    task === "generate_bullets"
      ? (resume[options.section] ?? EMPTY_ITEMS)
      : EMPTY_ITEMS;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="AI Resume Assistant"
      description="Generate and review professional resume suggestions."
      size="xl"
    >
      <div className="space-y-6">
        <AITaskSelector
          selected={task}
          onChange={onTaskChange}
          disabled={ai.loading}
        />

        <AITaskForm
          task={task}
          items={items}
          options={options}
          providers={providers}
          onChange={onOptionChange}
          disabled={ai.loading}
        />

        <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <input
            type="checkbox"
            checked={confirmed}
            disabled={ai.loading}
            onChange={(event) => setConfirmed(event.target.checked)}
            className="mt-0.5 size-4 accent-indigo-600"
          />

          <span className="text-xs leading-relaxed text-slate-600">
            I understand that relevant resume information and job descriptions
            may be sent to configured AI providers, including cloud fallback
            providers.
          </span>
        </label>

        {validationError && (
          <p role="alert" className="text-sm text-red-600">
            {validationError}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Button
            leftIcon={<Sparkles size={16} />}
            disabled={ai.loading || !confirmed}
            loading={ai.loading}
            onClick={handleGenerate}
          >
            Generate with AI
          </Button>

          {ai.loading && (
            <Button variant="outline" onClick={ai.cancel}>
              Cancel
            </Button>
          )}
        </div>

        {ai.loading && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-xl bg-indigo-50 p-5 text-indigo-700"
          >
            <LoaderCircle size={24} className="animate-spin" />

            <p className="text-sm">AI is analyzing your information...</p>
          </div>
        )}

        {ai.status === "cancelled" && (
          <p role="status" className="text-sm text-slate-500">
            AI task cancelled.
          </p>
        )}

        {ai.error && (
          <div role="alert" className="space-y-3 rounded-xl bg-red-50 p-4">
            <p className="flex items-center gap-2 text-sm text-red-700">
              <AlertCircle size={16} />

              {ai.error}
            </p>

            <Button
              size="sm"
              variant="outline"
              disabled={
                !confirmed ||
                ai.errorCode === "AI_QUOTA_EXCEEDED" ||
                ai.errorCode === "AI_CONTENT_BLOCKED"
              }
              onClick={handleGenerate}
            >
              Try Again
            </Button>
          </div>
        )}

        {result && (
          <div className="space-y-5 border-t border-slate-200 pt-5">
            <AIProviderBadge meta={ai.meta} />

            {ai.meta?.quota && (
              <p className="text-xs text-slate-500">
                {ai.meta.quota.remaining}

                {" daily AI requests remaining"}
              </p>
            )}

            {result.overview && (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                {result.overview}
              </p>
            )}

            {isTextTask && (
              <AISuggestionReview
                key={reviewKey}
                resume={resume}
                suggestions={result.suggestions}
                onApply={onApply}
              />
            )}

            {result.task === "suggest_skills" && (
              <AISkillSuggestions
                key={reviewKey}
                suggestions={result.suggestions}
                resume={resume}
                onAddSkill={onAddSkill}
              />
            )}

            {result.task === "analyze_job" && (
              <JobAnalysisResult result={result} />
            )}

            {Boolean(result.missingRequirements?.length) && (
              <section className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h3 className="font-semibold text-amber-800">
                  Requirements to Review
                </h3>

                {result.missingRequirements.map((item, index) => (
                  <p
                    key={`${item}-${index}`}
                    className="text-sm text-amber-900"
                  >
                    • {item}
                  </p>
                ))}

                <p className="text-xs text-amber-700">
                  Do not add missing qualifications unless you actually possess
                  them.
                </p>
              </section>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default memo(AIWorkspace);
