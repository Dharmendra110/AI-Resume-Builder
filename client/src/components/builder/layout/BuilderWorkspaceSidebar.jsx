import { memo } from "react";
import BuilderWorkspaceTabs from "./BuilderWorkspaceTabs.jsx";
import BuilderSidebar from "./BuilderSidebar.jsx";
import CustomizationSidebar from "../customization/CustomizationSidebar.jsx";

const BuilderWorkspaceSidebar = ({
  workspace,
  onWorkspaceChange,
  activeCustomizationSection,
  onCustomizationSelect,
  sections,
  activeSection,
  onSelect,
}) => (
  <div className="flex h-full min-h-0 flex-col">
    <BuilderWorkspaceTabs value={workspace} onChange={onWorkspaceChange} />
    <div className="min-h-0 flex-1">
      {workspace === "design" ? (
        <CustomizationSidebar
          activeSection={activeCustomizationSection}
          onSelect={onCustomizationSelect}
        />
      ) : (
        <BuilderSidebar
          sections={sections}
          activeSection={activeSection}
          onSelect={onSelect}
        />
      )}
    </div>
  </div>
);
export default memo(BuilderWorkspaceSidebar);
