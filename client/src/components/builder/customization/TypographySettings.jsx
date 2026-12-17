import Select from "../../common/Select.jsx";

import CustomizationSection from "./CustomizationSection.jsx";

import RangeControl from "./RangeControl.jsx";

import useCustomization from "../../../hooks/useCustomization.js";

import {
  FONT_OPTIONS,
  CUSTOMIZATION_LIMITS,
} from "../../../constants/customization.js";

const TypographySettings = () => {
  const {
    settings,
    updateSetting,
  } = useCustomization();

  return (
    <div className="space-y-5">

      <CustomizationSection
        title="Font Family"
        description="Choose a clear and readable font."
      >

        <Select
          label="Resume Font"
          value={settings.fontFamily}
          options={FONT_OPTIONS}
          onChange={(event) =>
            updateSetting(
              "fontFamily",
              event.target.value
            )
          }
        />

        <div
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-800"
          style={{
            fontFamily:
              `"${settings.fontFamily}", Arial, sans-serif`,

            fontSize:
              `${settings.fontSize}pt`,

            lineHeight:
              settings.lineHeight,
          }}
        >

          <p className="mb-2 text-lg font-bold">
            Alex Morgan
          </p>

          <p className="font-semibold">
            Full Stack Developer
          </p>

          <p className="mt-2">
            The quick brown fox jumps
            over the lazy dog.
          </p>

          <p className="mt-2">
            ABCDEFGHIJKLMNOPQRSTUVWXYZ
          </p>

          <p>
            0123456789
          </p>

        </div>

      </CustomizationSection>

      <CustomizationSection
        title="Text Size"
      >

        <RangeControl
          label="Font Size"
          value={settings.fontSize}
          {...CUSTOMIZATION_LIMITS.fontSize}
          unit="pt"
          description="Controls the base text size of your resume."
          onChange={(value) =>
            updateSetting("fontSize", value)
          }
        />

        <RangeControl
          label="Line Height"
          value={settings.lineHeight}
          {...CUSTOMIZATION_LIMITS.lineHeight}
          unit="×"
          description="Controls vertical spacing between lines of text."
          onChange={(value) =>
            updateSetting("lineHeight", value)
          }
        />

      </CustomizationSection>

    </div>
  );
};

export default TypographySettings;