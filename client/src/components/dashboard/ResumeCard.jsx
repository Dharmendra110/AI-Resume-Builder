import {
  FileText,
  ArrowRight,
  Clock3,
  Pencil,
  Copy,
  Trash2,
} from "lucide-react";

import { LayoutTemplate } from "lucide-react";

import { getTemplateById } from "../../constants/templates.js";

import Button from "../common/Button.jsx";

import ProgressBar from "../common/ProgressBar.jsx";

import { getCompletion, formatResumeDate } from "../../utils/dashboardUtils.js";

const ResumeCard = ({
  resume,
  onEdit,
  onRename,
  onDuplicate,
  onDelete,

  onChangeTemplate,
}) => {
  const completion = getCompletion(resume);

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      {/* Resume Information */}

      <div className="flex items-start gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <FileText size={25} />
        </div>

        <div className="min-w-0 flex-1">
          <h3
            title={resume.title}
            className="truncate font-semibold text-slate-900"
          >
            {resume.title}
          </h3>

          <p className="mt-1 truncate text-xs text-slate-500">
            {resume.personalInfo?.fullName || "Candidate name not added"}
          </p>

          <span className="mt-2 inline-block rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium capitalize text-slate-600">
            {resume.resumeType}
          </span>

          {/* Current Template */}
          <p className="mt-2 text-xs text-slate-500">
            Template:{" "}
            <span className="font-medium text-slate-700">
              {getTemplateById(resume.template)?.name ?? "Unknown"}
            </span>
          </p>
        </div>
      </div>

      {/* Completion */}

      <div className="mt-6">
        <ProgressBar label="Resume Completion" value={completion} size="sm" />
      </div>

      {/* Updated Date */}

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <Clock3 size={14} />
        Updated {formatResumeDate(resume.updatedAt)}
      </div>

      {/* Edit */}

      <Button
        variant="outline"
        fullWidth
        className="mt-5"
        rightIcon={<ArrowRight size={16} />}
        onClick={() => onEdit(resume)}
      >
        Continue Editing
      </Button>

      <Button
        variant="ghost"
        fullWidth
        className="mt-2"
        leftIcon={<LayoutTemplate size={16} />}
        onClick={() => onChangeTemplate(resume)}
      >
        Change Template
      </Button>

      {/* Other Actions */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onRename(resume)}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
        >
          <Pencil size={14} />
          Rename
        </button>

        <button
          type="button"
          onClick={() => onDuplicate(resume)}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
        >
          <Copy size={14} />
          Duplicate
        </button>

        <button
          type="button"
          onClick={() => onDelete(resume)}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium text-red-500 hover:bg-red-50"
        >
          <Trash2 size={14} />
          Delete
        </button>
      </div>
    </article>
  );
};

export default ResumeCard;
