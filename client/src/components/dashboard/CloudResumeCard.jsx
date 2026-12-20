import {
  FileText,
  Pencil,
  ScanSearch,
  Copy,
  Star,
  Trash2,
  LayoutTemplate,
} from "lucide-react";

import Button from "../common/Button.jsx";

import { getTemplateById } from "../../constants/templates.js";

function formatUpdatedAt(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString();
}

const CloudResumeCard = ({
  resume,

  busy = false,

  onEdit,
  onRename,
  onATS,
  onDuplicate,
  onFavorite,
  onDelete,
}) => {
  const template = getTemplateById(resume.template);

  return (
    <article className="group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md sm:p-4">
      {/* Card cover */}

      <button
        type="button"
        onClick={() => onEdit(resume)}
        disabled={busy}
        aria-label={`Edit ${resume.title}`}
        className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-slate-50 to-indigo-50 sm:h-40"
      >
        <div className="flex w-20 flex-col gap-2 rounded-md border border-indigo-100 bg-white p-3 shadow-sm transition-transform motion-safe:group-hover:-translate-y-1">
          <FileText size={24} className="mx-auto text-indigo-500" />

          <div className="h-1 w-full rounded bg-slate-300" />

          <div className="h-1 w-3/4 rounded bg-slate-200" />

          <div className="h-1 w-full rounded bg-slate-200" />

          <div className="h-1 w-2/3 rounded bg-slate-200" />
        </div>

        <span className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-[11px] font-medium capitalize text-slate-600">
          {resume.resumeType}
        </span>

        {resume.isFavorite && (
          <Star
            size={18}
            className="absolute right-3 top-3 fill-amber-400 text-amber-500"
            aria-label="Favorite resume"
          />
        )}
      </button>

      {/* Metadata */}

      <div className="flex-1 space-y-2 py-4">
        <h3
          title={resume.title}
          className="line-clamp-2 min-h-10 break-words text-sm font-semibold leading-5 text-slate-900"
        >
          {resume.title || "Untitled Resume"}
        </h3>

        <p className="flex items-center gap-2 text-xs text-slate-500">
          <LayoutTemplate size={14} className="shrink-0" />

          <span className="truncate">{template?.name || resume.template}</span>
        </p>

        <p className="text-xs text-slate-400">
          Updated {formatUpdatedAt(resume.updatedAt)}
        </p>
      </div>

      {/* Main Actions */}

      <div className="grid grid-cols-2 gap-2">
        <Button
          size="sm"
          disabled={busy}
          leftIcon={<Pencil size={14} />}
          onClick={() => onEdit(resume)}
        >
          Edit
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          leftIcon={<ScanSearch size={14} />}
          onClick={() => onATS(resume)}
        >
          ATS Check
        </Button>
      </div>

      {/* Secondary Actions */}

      <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <Button
          variant="ghost"
          size="icon"
          disabled={busy}
          aria-label={`Rename ${resume.title}`}
          title="Rename resume"
          onClick={() => onRename(resume)}
        >
          <Pencil size={17} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          disabled={busy}
          aria-label="Duplicate resume"
          title="Duplicate resume"
          onClick={() => onDuplicate(resume)}
        >
          <Copy size={17} />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          disabled={busy}
          aria-label={
            resume.isFavorite ? "Remove from favorites" : "Add to favorites"
          }
          aria-pressed={Boolean(resume.isFavorite)}
          title="Toggle favorite"
          onClick={() => onFavorite(resume)}
        >
          <Star
            size={17}
            className={
              resume.isFavorite
                ? "fill-amber-400 text-amber-500"
                : "text-slate-500"
            }
          />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          disabled={busy}
          aria-label="Delete resume"
          title="Delete resume"
          className="text-red-500 hover:bg-red-50 hover:text-red-600"
          onClick={() => onDelete(resume)}
        >
          <Trash2 size={17} />
        </Button>
      </div>
    </article>
  );
};

export default CloudResumeCard;
