import useResume from "./useResume.js";

import {
  getTemplateById,
} from "../constants/templates.js";

import {
  sanitizeCustomization,
  sanitizeSectionOrder,
  sanitizeHiddenSections,
  getTemplateCustomization,
} from "../utils/customizationUtils.js";

const useCustomization = () => {
  const {
    resume,

    setTemplate,

    updateCustomization,
    applyCustomizationPreset,

    resetCustomization,
    resetSectionLayout,
    resetResumeDesign,

    reorderSections,
    toggleSectionVisibility,
  } = useResume();

  const settings =
    sanitizeCustomization(
      resume.customization
    );

  const sectionOrder =
    sanitizeSectionOrder(
      resume.sectionOrder,
      resume.resumeType
    );

  const hiddenSections =
    sanitizeHiddenSections(
      resume.hiddenSections,
      resume.resumeType
    );

  const selectedTemplate =
    getTemplateById(
      resume.template
    );

  const defaults =
    getTemplateCustomization(
      resume.template
    );

  const isCustomized = Object.keys(
    defaults
  ).some(
    (key) =>
      settings[key] !== defaults[key]
  );

  const updateSetting = (
    key,
    value
  ) => {
    updateCustomization({
      [key]: value,
    });
  };

  const applyTemplateColor = () => {
    updateSetting(
      "accentColor",
      selectedTemplate.accentColor
    );
  };

  const moveSectionUp = (index) => {
    if (index <= 1) return;

    reorderSections(
      index,
      index - 1
    );
  };

  const moveSectionDown = (index) => {
    if (
      index <= 0 ||
      index >= sectionOrder.length - 1
    ) {
      return;
    }

    reorderSections(
      index,
      index + 1
    );
  };

  return {
    settings,

    selectedTemplate,

    sectionOrder,
    hiddenSections,

    isCustomized,

    setTemplate,

    updateSetting,
    applyCustomizationPreset,
    applyTemplateColor,

    resetCustomization,
    resetSectionLayout,
    resetResumeDesign,

    moveSectionUp,
    moveSectionDown,

    toggleSectionVisibility,
  };
};

export default useCustomization;