import { memo } from "react";
import { Search, X } from "lucide-react";

import { TEMPLATE_CATEGORIES } from "../../../constants/templates.js";

const TemplateFilters = ({
  search,
  category,
  onSearchChange,
  onCategoryChange,
}) => {
  return (
    <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
      {/* Search */}

      <div className="relative w-full min-w-0 sm:max-w-md">
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          value={search}
          aria-label="Search resume templates"
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search resume templates..."
          className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />

        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-800"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* Category Filters */}

      <div
        role="group"
        aria-label="Filter template categories"
        className="flex flex-wrap items-center gap-2"
      >
        {TEMPLATE_CATEGORIES.map((option) => {
          const active = category === option.value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(option.value)}
              className={`min-h-9 rounded-full border px-3 py-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                active
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default memo(TemplateFilters);
