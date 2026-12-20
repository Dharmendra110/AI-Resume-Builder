import { memo } from "react";
import { ArrowRight, Eye, CheckCircle2 } from "lucide-react";

import Button from "../../common/Button.jsx";

import TemplateThumbnail from "./TemplateThumbnail.jsx";

const TemplateCard = ({
  template,
  resume,

  selected = false,
  selectionMode = "create",

  disabled = false,

  onPreview,
  onSelect,
}) => {
  return (
    <article
      className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md ${
        selected
          ? "border-indigo-500 ring-2 ring-indigo-100"
          : "border-slate-200"
      }`}
    >
      {/* Template Preview */}

      <div className="relative min-w-0">
        <TemplateThumbnail resume={resume} templateId={template.id} />

        {selected && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white">
            <CheckCircle2 size={14} className="shrink-0" />
            Current Template
          </span>
        )}
      </div>

      {/* Template Information */}

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <h3 className="break-words text-base font-semibold text-slate-900 sm:text-lg">
          {template.name}
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">
          {template.description}
        </p>

        <div className="mt-4 flex min-w-0 flex-wrap gap-1.5">
          {(template.recommendedFor ?? []).slice(0, 2).map((role) => (
            <span
              key={role}
              className="max-w-full break-words rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-600"
            >
              {role}
            </span>
          ))}
        </div>

        {/* Actions */}

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            disabled={disabled}
            leftIcon={<Eye size={15} />}
            onClick={() => onPreview(template)}
          >
            Preview
          </Button>

          <Button
            size="sm"
            fullWidth
            disabled={disabled}
            rightIcon={<ArrowRight size={15} />}
            onClick={() => onSelect(template)}
          >
            {selectionMode === "apply" ? "Apply" : "Use"}
          </Button>
        </div>
      </div>
    </article>
  );
};

export default memo(TemplateCard);
