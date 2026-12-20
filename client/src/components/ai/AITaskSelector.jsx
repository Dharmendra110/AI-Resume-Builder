import { memo } from "react";
import {
  FileText,
  ListChecks,
  Brain,
  BriefcaseBusiness,
  Target,
} from "lucide-react";

import { AI_TASKS } from "../../constants/aiTasks.js";

const icons = {
  FileText,
  ListChecks,
  Brain,
  BriefcaseBusiness,
  Target,
};

const AITaskSelector = ({ selected, onChange, disabled = false }) => {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {AI_TASKS.map((task) => {
        const Icon = icons[task.icon];

        const active = selected === task.id;

        return (
          <button
            key={task.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChange(task.id)}
            className={`rounded-xl border p-4 text-left transition
              ${
                active
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-slate-200 bg-white hover:border-indigo-300"
              }
              disabled:opacity-60
            `}
          >
            <div className="mb-3 grid size-10 place-items-center rounded-lg bg-indigo-100 text-indigo-600">
              <Icon size={20} />
            </div>

            <h3 className="text-sm font-semibold text-slate-900">
              {task.title}
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {task.description}
            </p>
          </button>
        );
      })}
    </div>
  );
};

export default memo(AITaskSelector);
