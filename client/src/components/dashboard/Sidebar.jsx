import { Link, useLocation } from "react-router";

import { X, Cloud } from "lucide-react";

import Logo from "../layout/Logo.jsx";

import cn from "../../utils/cn.js";

import {
  DASHBOARD_NAVIGATION,
  CAREER_TOOLS,
} from "../../constants/dashboard.js";

const Sidebar = ({ open, onClose }) => {
  const location = useLocation();

  const currentRoute = location.pathname + location.hash;

  return (
    <aside
      id="dashboard-sidebar"
      className={cn(
        "fixed inset-y-0 left-0 z-50",
        "flex w-64 max-w-[85vw] shrink-0 flex-col",
        "border-r border-slate-200 bg-white",
        "transition-transform duration-300 motion-reduce:transition-none",
        "lg:sticky lg:top-0 lg:h-dvh",
        "lg:visible lg:translate-x-0",

        open ? "visible translate-x-0" : "invisible -translate-x-full",
      )}
    >
      {/* Logo */}

      <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-100 px-5">
        <Logo />

        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X size={21} />
        </button>
      </div>

      {/* Navigation */}

      <nav
        aria-label="Dashboard navigation"
        className="builder-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-6"
      >
        <p className="mb-3 px-3 text-[11px] font-semibold tracking-widest text-slate-400">
          WORKSPACE
        </p>

        <div className="space-y-1">
          {DASHBOARD_NAVIGATION.map((item) => {
            const Icon = item.icon;

            const active = currentRoute === item.to;

            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-3",
                  "text-sm font-medium transition-colors",

                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                <Icon size={20} />

                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Career Tools */}

        <p className="mb-3 mt-9 px-3 text-[11px] font-semibold tracking-widest text-slate-400">
          CAREER TOOLS
        </p>

        {CAREER_TOOLS.map((item) => {
          const Icon = item.icon;

          const active = location.pathname === item.to;

          return (
            <Link
              key={item.id}
              to={item.to}
              onClick={onClose}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-3",
                "text-sm font-medium transition-colors",

                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              <Icon size={20} />

              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Local Workspace Information */}

      <div className="shrink-0 border-t border-slate-100 p-3">
        <div className="rounded-xl bg-indigo-50 p-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-700">
            <Cloud size={17} className="shrink-0" />
            Cloud Workspace
          </div>

          <p className="mt-2 text-xs leading-relaxed text-indigo-700/80">
            Manage saved resumes through your authenticated account.
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
