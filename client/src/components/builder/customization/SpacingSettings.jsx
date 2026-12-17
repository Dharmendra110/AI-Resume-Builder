import CustomizationSection from "./CustomizationSection.jsx";

import RangeControl from "./RangeControl.jsx";

import useCustomization from "../../../hooks/useCustomization.js";

import {
  CUSTOMIZATION_LIMITS,
  CUSTOMIZATION_PRESETS,
} from "../../../constants/customization.js";

const SpacingSettings = () => {
  const {
    settings,
    updateSetting,
    applyCustomizationPreset,
  } = useCustomization();

  return (
    <div className="space-y-5">

      {/* Presets */}

      <CustomizationSection
        title="Layout Presets"
        description="Quickly adjust document density."
      >

        <div className="space-y-2">

          {CUSTOMIZATION_PRESETS.map(
            (preset) => {
              const active = Object.entries(
                preset.settings
              ).every(
                ([key, value]) =>
                  settings[key] === value
              );

              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    applyCustomizationPreset(
                      preset.id
                    )
                  }
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-slate-200 hover:border-indigo-300"
                  }`}
                >

                  <p className="text-sm font-semibold text-slate-800">
                    {preset.label}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {preset.description}
                  </p>

                </button>
              );
            }
          )}

        </div>

      </CustomizationSection>

      {/* Spacing */}

      <CustomizationSection
        title="Document Spacing"
      >

        <RangeControl
          label="Section Spacing"
          value={settings.sectionSpacing}
          {...CUSTOMIZATION_LIMITS.sectionSpacing}
          unit="pt"
          description="Adjust the space between resume sections."
          onChange={(value) =>
            updateSetting(
              "sectionSpacing",
              value
            )
          }
        />

        <RangeControl
          label="Page Margin"
          value={settings.pageMargin}
          {...CUSTOMIZATION_LIMITS.pageMargin}
          unit="mm"
          description="Adjust the space around the document edges."
          onChange={(value) =>
            updateSetting(
              "pageMargin",
              value
            )
          }
        />

      </CustomizationSection>

      {/* Paper Size */}

      <CustomizationSection
        title="Paper Size"
      >

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">

          <div>

            <p className="text-sm font-semibold">
              A4
            </p>

            <p className="mt-1 text-xs text-slate-500">
              210 × 297 mm
            </p>

          </div>

          <span className="text-xs font-medium text-indigo-600">
            Selected
          </span>

        </div>

        <p className="text-xs text-slate-500">
          A4 is currently the supported
          document size.
        </p>

      </CustomizationSection>

    </div>
  );
};

export default SpacingSettings;