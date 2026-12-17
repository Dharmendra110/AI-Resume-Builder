import {
  useState,
} from "react";

import {
  Check,
  Palette,
} from "lucide-react";

import Button from "../../common/Button.jsx";

import CustomizationSection from "./CustomizationSection.jsx";

import useCustomization from "../../../hooks/useCustomization.js";

import {
  COLOR_OPTIONS,
} from "../../../constants/customization.js";

import {
  isValidAccentColor,
} from "../../../utils/customizationUtils.js";

const ColorSettings = () => {
  const {
    settings,
    selectedTemplate,
    updateSetting,
    applyTemplateColor,
  } = useCustomization();

  const [draftColor, setDraftColor] =
    useState(null);

  const accentColor =
    settings.accentColor;

  const inputColor =
    draftColor ?? accentColor;

  const isInvalid =
    !isValidAccentColor(inputColor);

  const selectColor = (color) => {
    if (!isValidAccentColor(color)) {
      return;
    }

    updateSetting(
      "accentColor",
      color
    );

    setDraftColor(null);
  };

  const handleHexChange = (event) => {
    const value =
      event.target.value;

    setDraftColor(value);

    if (isValidAccentColor(value)) {
      updateSetting(
        "accentColor",
        value
      );
    }
  };

  return (
    <div className="space-y-5">

      <CustomizationSection
        title="Accent Color"
        description="Choose a color for section headings, borders and professional links."
      >

        <div
          role="group"
          aria-label="Preset accent colors"
          className="grid grid-cols-4 gap-3"
        >

          {COLOR_OPTIONS.map((color) => {
            const active =
              accentColor.toLowerCase() ===
              color.toLowerCase();

            return (
              <button
                key={color}
                type="button"
                title={color}
                aria-label={`Choose color ${color}`}
                aria-pressed={active}
                onClick={() =>
                  selectColor(color)
                }
                style={{
                  backgroundColor: color,
                }}
                className={`mx-auto flex size-10 items-center justify-center rounded-full transition-transform hover:scale-110 ${
                  active
                    ? "ring-2 ring-indigo-500 ring-offset-2"
                    : ""
                }`}
              >

                {active && (
                  <Check
                    size={19}
                    className="text-white"
                  />
                )}

              </button>
            );
          })}

        </div>

      </CustomizationSection>

      <CustomizationSection
        title="Custom Color"
      >

        <div className="flex min-w-0 items-center gap-3">

          <input
            type="color"
            aria-label="Choose custom accent color"
            value={accentColor}
            onChange={(event) =>
              selectColor(event.target.value)
            }
            className="h-12 w-14 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
          />

          <div className="min-w-0 flex-1">

            <label
              htmlFor="accent-hex"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              HEX Color
            </label>

            <input
              id="accent-hex"
              type="text"
              value={inputColor}
              maxLength={7}
              aria-invalid={isInvalid}
              placeholder="#111827"
              onChange={handleHexChange}
              onBlur={() => {
                setDraftColor(null);
              }}
              className={`h-10 w-full rounded-lg border px-3 font-mono text-sm outline-none ${
                isInvalid
                  ? "border-red-400"
                  : "border-slate-200 focus:border-indigo-500"
              }`}
            />

          </div>

        </div>

        {isInvalid && (
          <p
            role="alert"
            className="text-xs text-red-600"
          >
            Enter a valid 6-digit HEX color.
          </p>
        )}

        {/* Local Preview */}

        <div className="rounded-xl border border-slate-200 p-4">

          <h4
            className="border-b pb-1 text-sm font-bold uppercase"
            style={{
              color: accentColor,
              borderColor: accentColor,
            }}
          >
            Professional Summary
          </h4>

          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Your selected color will be applied
            to the resume design.
          </p>

        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          Prefer dark, high-contrast colors
          for readable text on white paper.
        </p>

      </CustomizationSection>

      <CustomizationSection
        title="Recommended Color"
      >

        <div className="flex items-center gap-3">

          <div
            className="size-9 rounded-lg border border-slate-200"
            style={{
              backgroundColor:
                selectedTemplate.accentColor,
            }}
          />

          <div className="min-w-0">

            <p className="text-sm font-medium">
              {selectedTemplate.name}
            </p>

            <p className="text-xs text-slate-500">
              {selectedTemplate.accentColor}
            </p>

          </div>

        </div>

        <Button
          variant="outline"
          fullWidth
          leftIcon={<Palette size={16} />}
          onClick={() => {
            applyTemplateColor();
            setDraftColor(null);
          }}
        >
          Use Recommended Color
        </Button>

      </CustomizationSection>

    </div>
  );
};

export default ColorSettings;