import { Menu, Cloud, UserRound } from "lucide-react";

import { Link } from "react-router";

import useAuth from "../../hooks/useAuth.js";

const DashboardHeader = ({ onMenuClick, menuOpen }) => {
  const { user } = useAuth();

  const name = user?.name || "Your account";

  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
      <div className="flex min-h-16 min-w-0 items-center justify-between gap-3 px-3 py-2 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open sidebar"
            aria-expanded={menuOpen}
            aria-controls="dashboard-sidebar"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu size={23} />
          </button>

          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
              Career Workspace
            </h2>

            <p className="hidden text-xs text-slate-500 sm:block">
              Create and manage your professional resumes
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700 md:flex">
            <Cloud size={16} />
            Cloud Workspace
          </div>

          <Link
            to="/profile"
            aria-label="Open profile"
            className="flex items-center gap-3 rounded-xl p-1 hover:bg-slate-50"
          >
            <div className="hidden max-w-36 text-right md:block">
              <p className="truncate text-sm font-semibold text-slate-700">
                {name}
              </p>

              <p className="truncate text-xs text-slate-500">
                {user?.email || ""}
              </p>
            </div>

            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
              {user?.name ? initial : <UserRound size={20} />}
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
