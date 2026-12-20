import { memo } from "react";
import { ChevronRight, SlidersHorizontal } from "lucide-react";

import { CUSTOMIZATION_SECTIONS } from "../../../constants/customizationSections.js";

import ResetSettings from "./ResetSettings.jsx";

const CustomizationSidebar = ({ activeSection, onSelect }) => {
  return (
    <aside className="flex h-full min-h-0 min-w-0 flex-col bg-white xl:border-r xl:border-slate-200">
      {/* Header */}

      <div className="shrink-0 border-b border-slate-100 p-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={18} className="text-indigo-600" />

          <h2 className="text-sm font-bold text-slate-900">Design Settings</h2>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          Customize your professional resume appearance.
        </p>
      </div>

      {/* Navigation */}

      <nav
        aria-label="Customization categories"
        className="builder-scroll min-h-0 flex-1 space-y-1 overflow-y-auto p-2 sm:p-3"
      >
        {CUSTOMIZATION_SECTIONS.map((section) => {
          const Icon = section.icon;

          const active = activeSection === section.id;

          return (
            <button
              key={section.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelect(section.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={18} className="shrink-0" />

              <span className="min-w-0 flex-1 break-words">
                {section.label}
              </span>

              {active && <ChevronRight size={15} />}
            </button>
          );
        })}
      </nav>

      {/* Reset Controls */}

      <div className="shrink-0 border-t border-slate-100 p-3">
        <ResetSettings />
      </div>
    </aside>
  );
};

export default memo(CustomizationSidebar);
