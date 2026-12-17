import { AI_TONES, JOB_REQUIRED_TASKS } from "../../constants/aiTasks.js";

import { formatProviderSequence } from "../../constants/aiProviders.js";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const AITaskForm = ({
  task,
  resume,
  options,
  providers,
  onChange,
  disabled,
}) => {
  const needsJob = JOB_REQUIRED_TASKS.includes(task);

  const supportsJob = needsJob || task === "suggest_skills";

  const items = resume[options.section] ?? [];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Target Job Role
          <input
            value={options.targetRole}
            maxLength={150}
            disabled={disabled}
            placeholder="MERN Stack Developer"
            onChange={(event) => onChange("targetRole", event.target.value)}
            className={inputClass}
          />
        </label>

        <label className="text-sm font-medium">
          Writing Tone
          <select
            value={options.tone}
            disabled={disabled}
            className={inputClass}
            onChange={(event) => onChange("tone", event.target.value)}
          >
            {AI_TONES.map((tone) => (
              <option key={tone.value} value={tone.value}>
                {tone.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-700">AI Mode</p>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-sm font-semibold text-slate-700">
            Automatic Model Selection
          </p>

          <p className="mt-1 break-words text-xs leading-relaxed text-slate-500">
            {providers.length
              ? formatProviderSequence(providers)
              : "Configured Gemini and Ollama models"}
          </p>
        </div>
      </div>

      {task === "generate_bullets" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Section
            <select
              value={options.section}
              disabled={disabled}
              className={inputClass}
              onChange={(event) => onChange("section", event.target.value)}
            >
              <option value="projects">Projects</option>

              <option value="experience">Experience</option>
            </select>
          </label>

          <label className="text-sm font-medium">
            Select Item
            <select
              value={options.itemId}
              disabled={disabled}
              className={inputClass}
              onChange={(event) => onChange("itemId", event.target.value)}
            >
              <option value="">Select a record</option>

              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title ||
                    item.jobTitle ||
                    item.company ||
                    "Untitled Record"}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {supportsJob && (
        <label className="block text-sm font-medium">
          Job Description
          {needsJob && <span className="text-red-500">{" *"}</span>}
          <textarea
            value={options.jobDescription}
            disabled={disabled}
            maxLength={15000}
            rows={7}
            placeholder="Paste the job description here..."
            className={inputClass}
            onChange={(event) => onChange("jobDescription", event.target.value)}
          />
          <span className="mt-1 block text-right text-xs text-slate-400">
            {options.jobDescription.length}
            /15000
          </span>
        </label>
      )}
    </div>
  );
};

export default AITaskForm;
