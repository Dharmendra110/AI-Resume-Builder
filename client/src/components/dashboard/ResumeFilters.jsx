import {
  Search,
  X,
} from "lucide-react";

import {
  RESUME_FILTER_OPTIONS,
  RESUME_SORT_OPTIONS,
} from "../../constants/dashboard.js";

const ResumeFilters = ({
  search,
  filter,
  sort,
  onSearchChange,
  onFilterChange,
  onSortChange,
}) => {
  return (
    <div className="flex flex-col gap-3 xl:flex-row">

      {/* Search */}

      <div className="relative flex-1">

        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search resumes"
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          placeholder="Search resumes..."
          className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />

        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <X size={17} />
          </button>
        )}

      </div>

      {/* Filters */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        <select
          aria-label="Filter by resume type"
          value={filter}
          onChange={(event) =>
            onFilterChange(event.target.value)
          }
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500"
        >
          {RESUME_FILTER_OPTIONS.map(
            (option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            )
          )}
        </select>

        <select
          aria-label="Sort resumes"
          value={sort}
          onChange={(event) =>
            onSortChange(event.target.value)
          }
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500"
        >
          {RESUME_SORT_OPTIONS.map(
            (option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            )
          )}
        </select>

      </div>
    </div>
  );
};

export default ResumeFilters;