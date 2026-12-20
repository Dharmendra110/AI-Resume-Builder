import RenderProfile from "../../performance/RenderProfile.jsx";
import { memo } from "react";
import {
  ArrowLeft,
  FileText,
  Pencil,
  Download,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  FilePenLine,
  LayoutTemplate,
  Sparkles,
  ScanSearch,
  Clock3,
} from "lucide-react";

import { TEMPLATES } from "../../../constants/templates.js";

import Button from "../../common/Button.jsx";
import BuilderActions from "../actions/BuilderActions.jsx";

const SAVE_STATES = {
  unsaved: {
    icon: Clock3,
    text: "Unsaved changes",
    color: "text-amber-600",
  },

  saving: {
    icon: LoaderCircle,
    text: "Saving changes...",
    color: "text-slate-500",
    spin: true,
  },

  saved: {
    icon: CheckCircle2,
    text: "Saved to cloud",
    color: "text-emerald-600",
  },

  pending: {
    icon: Clock3,
    text: "Unsaved changes",
    color: "text-amber-600",
  },

  dirty: {
    icon: Clock3,
    text: "Unsaved changes",
    color: "text-amber-600",
  },

  error: {
    icon: AlertCircle,
    text: "Unable to save",
    color: "text-red-600",
  },

  conflict: {
    icon: AlertCircle,
    text: "Version conflict",
    color: "text-red-600",
  },
};

const BuilderHeader = ({
  title,
  onTitleChange,

  template,
  onTemplateChange,

  saveStatus,
  onExport,
  onBack,
  onBrowseTemplates,

  workspace = "content",
  onToggleWorkspace,

  onOpenAI,
  onOpenATS,

  isExporting = false,
  exportDisabled = false,
}) => {
  const status = SAVE_STATES[saveStatus?.status] ?? SAVE_STATES.pending;

  const StatusIcon = status.icon;

  const isDesign = workspace === "design";

  return (
    <RenderProfile name="header">
      <header className="z-30 shrink-0 border-b border-slate-200 bg-white">
        {/* Main Header */}

        <div className="flex min-w-0 items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Back to dashboard"
              title="Back to dashboard"
              onClick={onBack}
              className="shrink-0"
            >
              <ArrowLeft size={20} />
            </Button>

            <div className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white sm:flex">
              <FileText size={23} />
            </div>

            {/* Editable Title */}

            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1">
                <input
                  type="text"
                  aria-label="Resume title"
                  value={title}
                  maxLength={80}
                  onChange={(event) => onTitleChange(event.target.value)}
                  onBlur={() => {
                    if (!title.trim()) {
                      onTitleChange("Untitled Resume");
                    }
                  }}
                  placeholder="Untitled Resume"
                  className="w-full min-w-0 max-w-96 rounded-md border border-transparent bg-transparent px-1 py-1 text-sm font-semibold text-slate-900 hover:border-slate-200 focus:border-indigo-500 focus:outline-none sm:text-base"
                />

                <Pencil
                  size={13}
                  className="hidden shrink-0 text-slate-400 sm:block"
                />
              </div>

              {/* Cloud Save Status */}

              <div
                role="status"
                aria-live="polite"
                title={saveStatus?.error || status.text}
                className={`mt-0.5 flex min-w-0 items-center gap-1.5 px-1 text-xs ${status.color}`}
              >
                <StatusIcon
                  size={13}
                  className={`shrink-0 ${status.spin ? "animate-spin" : ""}`}
                />

                <span className="truncate">{status.text}</span>
              </div>
            </div>
          </div>

          {/* Primary Action */}

          <Button
            className="shrink-0"
            leftIcon={<Download size={17} />}
            loading={isExporting}
            loadingText="Preparing..."
            disabled={exportDisabled || isExporting}
            onClick={onExport}
            aria-label="Export PDF"
          >
            <span className="hidden sm:inline">Export PDF</span>

            <span className="sm:hidden">PDF</span>
          </Button>
        </div>

        {/* Secondary Toolbar */}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-3 py-2 sm:px-5">
          {/* Template Controls */}

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <select
              aria-label="Resume template"
              value={template}
              onChange={(event) => onTemplateChange(event.target.value)}
              className="h-10 min-w-0 max-w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none sm:text-sm"
            >
              {TEMPLATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <Button
              variant="outline"
              size="sm"
              leftIcon={<LayoutTemplate size={16} />}
              onClick={onBrowseTemplates}
            >
              Templates
            </Button>

            <Button
              variant={isDesign ? "secondary" : "outline"}
              size="sm"
              aria-pressed={isDesign}
              leftIcon={
                isDesign ? (
                  <FilePenLine size={16} />
                ) : (
                  <SlidersHorizontal size={16} />
                )
              }
              onClick={onToggleWorkspace}
            >
              {isDesign ? "Edit Content" : "Customize"}
            </Button>
          </div>

          {/* Career Tools */}

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
              leftIcon={<Sparkles size={16} />}
              onClick={onOpenAI}
            >
              AI Assistant
            </Button>

            <Button
              variant="outline"
              size="sm"
              leftIcon={<ScanSearch size={16} />}
              onClick={onOpenATS}
            >
              ATS Check
            </Button>

            <div
              aria-hidden="true"
              className="hidden h-6 w-px bg-slate-200 lg:block"
            />

            <BuilderActions />
          </div>
        </div>
      </header>
    </RenderProfile>
  );
};

export default memo(BuilderHeader);
