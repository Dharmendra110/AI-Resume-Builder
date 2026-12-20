import { memo } from "react";
import { ArrowLeft, Eye } from "lucide-react";

import Button from "../../common/Button.jsx";

import TemplateSettings from "./TemplateSettings.jsx";
import TypographySettings from "./TypographySettings.jsx";
import ColorSettings from "./ColorSettings.jsx";
import SpacingSettings from "./SpacingSettings.jsx";
import SectionSettings from "./SectionSettings.jsx";

import { CUSTOMIZATION_SECTIONS } from "../../../constants/customizationSections.js";

const PANEL_REGISTRY = {
  template: TemplateSettings,
  typography: TypographySettings,
  colors: ColorSettings,
  spacing: SpacingSettings,
  sections: SectionSettings,
};

const CustomizationPanel = ({
  activeSection,
  onBrowseTemplates,
  onBackToContent,
  onPreview,
}) => {
  const section =
    CUSTOMIZATION_SECTIONS.find((item) => item.id === activeSection) ??
    CUSTOMIZATION_SECTIONS[0];

  const Panel = PANEL_REGISTRY[section.id];

  const Icon = section.icon;

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col bg-white">
      {/* Panel Header */}

      <header className="shrink-0 border-b border-slate-100 px-4 py-3 sm:px-5 sm:py-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Resume Customization
        </p>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Icon size={22} />
          </div>

          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            {section.label}
          </h1>
        </div>

        <p className="mt-3 text-sm text-slate-500">{section.description}</p>
      </header>

      {/* Dynamic Content */}

      <div
        key={section.id}
        className="builder-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50 p-3 sm:p-4"
      >
        <div className="@container mx-auto w-full min-w-0 max-w-3xl">
          <Panel onBrowseTemplates={onBrowseTemplates} />
        </div>
      </div>

      {/* Footer */}

      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white p-3 sm:p-4">
        <Button
          variant="outline"
          leftIcon={<ArrowLeft size={16} />}
          onClick={onBackToContent}
        >
          Edit Content
        </Button>

        <Button rightIcon={<Eye size={16} />} onClick={onPreview}>
          Preview
        </Button>
      </footer>
    </section>
  );
};

export default memo(CustomizationPanel);
