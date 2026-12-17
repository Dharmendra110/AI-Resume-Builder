import {
  List,
  FilePenLine,
  Eye,
} from "lucide-react";

const tabs = [
  {
    id: "sections",
    label: "Sections",
    icon: List,
  },
  {
    id: "editor",
    label: "Edit",
    icon: FilePenLine,
  },
  {
    id: "preview",
    label: "Preview",
    icon: Eye,
  },
];

const BuilderMobileTabs = ({
  activeTab,
  onChange,
}) => (
  <nav
    aria-label="Builder view"
    className="grid shrink-0 grid-cols-3 gap-1 border-t border-slate-100 bg-white p-2 xl:hidden"
  >

    {tabs.map((tab) => {
      const Icon = tab.icon;

      const active =
        activeTab === tab.id;

      return (
        <button
          key={tab.id}
          type="button"
          aria-pressed={active}
          onClick={() =>
            onChange(tab.id)
          }
          className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 text-xs font-medium transition-colors sm:gap-2 sm:text-sm ${
            active
              ? "bg-indigo-50 text-indigo-700"
              : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Icon
            size={17}
            className="shrink-0"
            aria-hidden="true"
          />

          {tab.label}
        </button>
      );
    })}

  </nav>
);

export default BuilderMobileTabs;