import {
  FilePenLine,
  SlidersHorizontal,
} from "lucide-react";

const workspaces = [
  {
    id: "content",
    label: "Content",
    icon: FilePenLine,
  },

  {
    id: "design",
    label: "Design",
    icon: SlidersHorizontal,
  },
];

const BuilderWorkspaceTabs = ({
  value,
  onChange,
}) => {
  return (
    <div
      role="group"
      aria-label="Builder workspace"
      className="grid shrink-0 grid-cols-2 gap-1 border-b border-slate-200 bg-slate-50 p-2"
    >

      {workspaces.map((workspace) => {
        const Icon = workspace.icon;

        const active =
          workspace.id === value;

        return (
          <button
            key={workspace.id}
            type="button"
            aria-pressed={active}
            onClick={() =>
              onChange(workspace.id)
            }
            className={`flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-medium transition-colors ${
              active
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >

            <Icon size={15} />

            {workspace.label}

          </button>
        );
      })}

    </div>
  );
};

export default BuilderWorkspaceTabs;