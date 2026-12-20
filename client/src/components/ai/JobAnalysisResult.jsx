import { memo } from "react";
const JobAnalysisResult = ({ result }) => {
  const groups = [
    {
      title: "Required Skills",
      items: result.requiredSkills,
    },

    {
      title: "Preferred Skills",
      items: result.preferredSkills,
    },

    {
      title: "Important Keywords",
      items: result.keywords,
    },

    {
      title: "Responsibilities",
      items: result.responsibilities,
    },

    {
      title: "Qualifications",
      items: result.qualifications,
    },
  ];

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
        <p className="text-xs font-medium text-indigo-600">TARGET POSITION</p>

        <h2 className="mt-1 text-xl font-bold text-slate-900">
          {result.jobTitle || "Job title not specified"}
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Experience: {result.experienceRequirement || "Not specified"}
        </p>
      </section>

      {groups.map((group) => (
        <section
          key={group.title}
          className="rounded-xl border border-slate-200 p-4"
        >
          <h3 className="mb-3 font-semibold">{group.title}</h3>

          {group.items?.length ? (
            <div className="flex flex-wrap gap-2">
              {group.items.map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">Not explicitly identified.</p>
          )}
        </section>
      ))}

      <p className="text-xs text-slate-500">
        Verify the extracted information against the original job description.
      </p>
    </div>
  );
};

export default memo(JobAnalysisResult);
