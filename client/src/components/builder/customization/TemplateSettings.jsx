import {
  useState,
} from "react";

import {
  CheckCircle2,
  LayoutTemplate,
  Palette,
  ArrowRight,
} from "lucide-react";

import Button from "../../common/Button.jsx";

import ConfirmDialog from "../../common/ConfirmDialog.jsx";

import CustomizationSection from "./CustomizationSection.jsx";

import useCustomization from "../../../hooks/useCustomization.js";

import {
  TEMPLATES,
} from "../../../constants/templates.js";

const TemplateSettings = ({
  onBrowseTemplates,
}) => {
  const {
    selectedTemplate,

    setTemplate,

    applyTemplateColor,

    resetCustomization,
  } = useCustomization();

  const [confirmReset, setConfirmReset] =
    useState(false);

  return (
    <div className="space-y-5">

      <CustomizationSection
        title="Choose Template"
        description="Switch designs without changing your resume information."
      >

        <div className="grid grid-cols-1 gap-2 @min-[480px]:grid-cols-2">

          {TEMPLATES.map((template) => {
            const active =
              selectedTemplate.id === template.id;

            return (
              <button
                key={template.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setTemplate(template.id)
                }
                className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-slate-200 hover:border-indigo-300"
                }`}
              >

                <div
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white"
                  style={{
                    backgroundColor:
                      template.accentColor,
                  }}
                >
                  <LayoutTemplate size={18} />
                </div>

                <span className="min-w-0 flex-1 text-xs font-semibold text-slate-700">
                  {template.name}
                </span>

                {active && (
                  <CheckCircle2
                    size={16}
                    className="shrink-0 text-indigo-600"
                  />
                )}

              </button>
            );
          })}

        </div>

        <Button
          variant="outline"
          fullWidth
          rightIcon={<ArrowRight size={16} />}
          onClick={onBrowseTemplates}
        >
          Browse All Templates
        </Button>

      </CustomizationSection>

      <CustomizationSection
        title="Template Defaults"
        description="Use recommended settings for your current template."
      >

        <Button
          variant="secondary"
          fullWidth
          leftIcon={<Palette size={16} />}
          onClick={applyTemplateColor}
        >
          Apply Recommended Color
        </Button>

        <Button
          variant="outline"
          fullWidth
          onClick={() =>
            setConfirmReset(true)
          }
        >
          Apply Recommended Settings
        </Button>

      </CustomizationSection>

      {confirmReset && (
        <ConfirmDialog
          open
          title="Apply Recommended Settings?"
          description="Your font, color and spacing settings will be reset to the selected template defaults. Resume content and section order will remain unchanged."
          confirmText="Apply Settings"
          onClose={() =>
            setConfirmReset(false)
          }
          onConfirm={() => {
            resetCustomization();
            setConfirmReset(false);
          }}
        />
      )}

    </div>
  );
};

export default TemplateSettings;