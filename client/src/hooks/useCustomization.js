import {
  selectCustomization,
  selectIsCustomized,
} from "../features/templates/customizationSelectors.js";
import {
  useDesignSelector,
  useCustomizationCommands,
  useTemplateSettings,
  useSectionLayout,
} from "./useCustomizationSelectors.js";

// Compatibility only. New panels use narrow hooks instead.
export default function useCustomization() {
  const settings = useDesignSelector(selectCustomization);
  const isCustomized = useDesignSelector(selectIsCustomized);
  const { updateSetting, applyCustomizationPreset, resetResumeDesign } =
    useCustomizationCommands();
  return {
    settings,
    isCustomized,
    updateSetting,
    applyCustomizationPreset,
    resetResumeDesign,
    ...useTemplateSettings(),
    ...useSectionLayout(),
  };
}
