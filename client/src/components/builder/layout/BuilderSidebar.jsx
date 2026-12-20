import RenderProfile from "../../performance/RenderProfile.jsx";
import { memo } from "react";
import { useSelector } from "react-redux";
import { useEditorScope } from "../../../hooks/useEditorState.js";
import {
  selectSidebarProgress,
  selectSidebarContentFlags,
} from "../../../features/builder/builderSelectors.js";
import { CheckCircle2, Circle, ChevronRight } from "lucide-react";

const BuilderSidebar = ({ sections, activeSection, onSelect }) => {
  const { editorId } = useEditorScope();
  const progress = useSelector((state) =>
    selectSidebarProgress(state, editorId),
  );
  const flags = useSelector((state) =>
    selectSidebarContentFlags(state, editorId),
  );

  return (
    <RenderProfile name="sidebar">
      <aside className="flex h-full min-h-0 min-w-0 flex-col bg-white xl:border-r xl:border-slate-200">
        {/* Completion Progress */}

        <div className="shrink-0 border-b border-slate-100 p-4">
          <h2 className="text-sm font-bold text-slate-900">Resume Sections</h2>

          <p className="mt-1 text-xs text-slate-500">
            Build your resume step by step.
          </p>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Completion
            </span>

            <span className="text-sm font-bold text-indigo-600">
              {progress}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Resume completion"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
          >
            <div
              style={{
                width: `${progress}%`,
              }}
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            />
          </div>
        </div>

        {/* Section Navigation */}

        <nav
          aria-label="Resume sections"
          className="builder-scroll min-h-0 flex-1 space-y-1 overflow-y-auto p-2 sm:p-3"
        >
          {sections.map((section) => {
            const Icon = section.icon;

            const isActive = activeSection?.id === section.id;

            const hasContent = flags[section.id];

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelect(section.id)}
                aria-current={isActive ? "step" : undefined}
                className={`flex min-h-11 w-full min-w-0 items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={19} className="shrink-0" />

                <span className="min-w-0 flex-1 break-words">
                  {section.shortLabel}
                </span>

                {hasContent ? (
                  <CheckCircle2
                    size={15}
                    className="shrink-0 text-emerald-500"
                    aria-label="Content added"
                  />
                ) : (
                  <Circle
                    size={15}
                    className="shrink-0 text-slate-300"
                    aria-label="Content not added"
                  />
                )}

                <ChevronRight
                  size={15}
                  aria-hidden="true"
                  className={`shrink-0 ${isActive ? "opacity-100" : "opacity-0"}`}
                />
              </button>
            );
          })}
        </nav>

        {/* Bottom Information */}

        <div className="hidden shrink-0 border-t border-slate-100 p-3 2xl:block">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-700">Resume Tip</p>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Keep your resume concise, relevant and focused on your target
              role.
            </p>
          </div>
        </div>
      </aside>
    </RenderProfile>
  );
};

export default memo(BuilderSidebar);
