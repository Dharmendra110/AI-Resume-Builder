import { memo } from "react";
import { Check, AlertCircle } from "lucide-react";

const SkillGroup = ({ title, values = [], matched = false }) => (
  <section className="space-y-3">
    <h3 className="text-sm font-semibold">
      {title}

      <span className="ml-2 text-xs font-normal text-slate-500">
        ({values.length})
      </span>
    </h3>

    {values.length ? (
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <span
            key={value}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs ${
              matched
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {matched ? <Check size={13} /> : <AlertCircle size={13} />}

            {value}
          </span>
        ))}
      </div>
    ) : (
      <p className="text-xs text-slate-500">None identified.</p>
    )}
  </section>
);

const ATSKeywordPanel = ({ analysis }) => {
  const keywords = analysis.categories.find((item) => item.id === "keywords");

  const skills = analysis.categories.find((item) => item.id === "skills");

  const experience = analysis.categories.find(
    (item) => item.id === "experience",
  );

  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <h2 className="text-lg font-bold">Job Requirement Analysis</h2>

        <p className="mt-1 text-xs text-slate-500">
          Based on detected or manually specified requirements.
        </p>
      </div>

      <SkillGroup title="Matched Keywords" values={keywords?.matched} matched />

      <SkillGroup
        title="Missing or Unverified Keywords"
        values={keywords?.missing}
      />

      <div className="grid gap-5 border-t border-slate-100 pt-5 md:grid-cols-2">
        <SkillGroup
          title="Matched Required Skills"
          values={skills?.required?.matched}
          matched
        />

        <SkillGroup
          title="Missing Required Skills"
          values={skills?.required?.missing}
        />

        <SkillGroup
          title="Matched Preferred Skills"
          values={skills?.preferred?.matched}
          matched
        />

        <SkillGroup
          title="Missing Preferred Skills"
          values={skills?.preferred?.missing}
        />

        <SkillGroup
          title="Work Experience Evidence"
          values={experience?.workEvidence}
          matched
        />

        <SkillGroup
          title="Project Evidence"
          values={experience?.projectEvidence}
          matched
        />
      </div>

      <p className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
        Keyword matches indicate textual evidence, not verified professional
        proficiency. Never add skills or qualifications you do not possess.
      </p>
    </section>
  );
};

export default memo(ATSKeywordPanel);
