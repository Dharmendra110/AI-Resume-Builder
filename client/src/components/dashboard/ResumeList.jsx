import {
  Files,
  SearchX,
} from "lucide-react";

import ResumeCard from "./ResumeCard.jsx";

const ResumeList = ({
  resumes,
  totalResumes,
  onEdit,
  onRename,
  onDuplicate,
  onDelete,
  onClearFilters,
  onChangeTemplate,
}) => {
  if (resumes.length === 0) {
    const hasResumes = totalResumes > 0;

    const Icon = hasResumes
      ? SearchX
      : Files;

    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white px-5 py-14 text-center">

        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">

          <Icon size={30} />

        </div>

        <h3 className="mt-5 text-lg font-semibold text-slate-900">
          {hasResumes
            ? "No matching resumes"
            : "No resumes yet"}
        </h3>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          {hasResumes
            ? "Try another search or reset your filters."
            : "Create your first professional resume to get started."}
        </p>

        {hasResumes ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-5 text-sm font-semibold text-indigo-600 hover:underline"
          >
            Clear Filters
          </button>
        ) : (
          <a
            href="#create-resume"
            className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Create First Resume
          </a>
        )}

      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">

      {resumes.map((resume) => (
        <ResumeCard
          key={resume.id}
          resume={resume}
          onEdit={onEdit}
          onRename={onRename}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onChangeTemplate={onChangeTemplate}
        />
      ))}

    </div>
  );
};

export default ResumeList;