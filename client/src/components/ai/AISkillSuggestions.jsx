import { memo, useState } from "react";

import Button from "../common/Button.jsx";

const AISkillSuggestions = ({ suggestions = [], resume, onAddSkill }) => {
  const [confirmed, setConfirmed] = useState({});

  function handleAdd(item, key) {
    if (!confirmed[key]) return;

    onAddSkill(item.category, item.skill);
  }

  if (!suggestions.length) {
    return (
      <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
        No additional skills were suggested.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {suggestions.map((item) => {
        const key = `${item.category}:${item.skill}`;

        const isAdded = Object.values(resume?.skills ?? {})
          .flat()
          .some(
            (skill) =>
              skill.trim().toLowerCase() === item.skill.trim().toLowerCase(),
          );

        return (
          <article
            key={key}
            className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="min-w-0 break-words font-semibold text-slate-900">
                {item.skill}
              </h3>

              <span className="text-xs capitalize text-slate-500">
                {item.category}
              </span>
            </div>

            <p className="break-words text-sm text-slate-600">{item.reason}</p>

            <p className="text-xs leading-relaxed text-slate-500">
              {item.status === "supported"
                ? "A matching skill mention was found in your resume. Verify your actual proficiency."
                : "Learning recommendation. Add only if you already possess this skill."}
            </p>

            {item.evidence && (
              <p className="break-words rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                {item.evidence}
              </p>
            )}

            <label className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
              <input
                type="checkbox"
                disabled={isAdded}
                checked={isAdded || Boolean(confirmed[key])}
                onChange={(event) =>
                  setConfirmed((previous) => ({
                    ...previous,
                    [key]: event.target.checked,
                  }))
                }
                className="mt-0.5 size-4 shrink-0 accent-indigo-600"
              />
              I confirm that I possess this skill and can accurately include it
              in my resume.
            </label>

            <Button
              size="sm"
              disabled={!confirmed[key] || isAdded}
              onClick={() => handleAdd(item, key)}
            >
              {isAdded ? "Added" : "Add to Resume"}
            </Button>
          </article>
        );
      })}
    </div>
  );
};

export default memo(AISkillSuggestions);
