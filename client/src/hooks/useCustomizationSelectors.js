import { useCallback } from "react";
import { useSelector } from "react-redux";
import { useEditorScope, useEditorCommands } from "./useEditorState.js";
import {
  selectTypography, selectAccentColor, selectSpacing, selectSelectedTemplate,
  selectSectionOrder, selectHiddenSections, selectSectionContentFlags,
} from "../features/templates/customizationSelectors.js";

export function useDesignSelector(selector) {
  const { editorId } = useEditorScope();
  return useSelector((state) => selector(state, editorId));
}

export function useCustomizationCommands() {
  const commands = useEditorCommands();
  const { updateCustomization } = commands;
  const updateSetting = useCallback((key, value) => {
    return updateCustomization({ [key]: value });
  }, [updateCustomization]);
  return { ...commands, updateSetting };
}

export function useTypographySettings() {
  const settings = useDesignSelector(selectTypography);
  const { updateSetting } = useCustomizationCommands();
  return { settings, updateSetting };
}

export function useSpacingSettings() {
  const settings = useDesignSelector(selectSpacing);
  const { updateSetting, applyCustomizationPreset } = useCustomizationCommands();
  return { settings, updateSetting, applyCustomizationPreset };
}

export function useTemplateSettings() {
  const selectedTemplate = useDesignSelector(selectSelectedTemplate);
  const { setTemplate, updateSetting, resetCustomization } = useCustomizationCommands();
  const applyTemplateColor = useCallback(() => {
    return updateSetting("accentColor", selectedTemplate.accentColor);
  }, [updateSetting, selectedTemplate]);
  return { selectedTemplate, setTemplate, applyTemplateColor, resetCustomization };
}

export function useColorSettings() {
  const accentColor = useDesignSelector(selectAccentColor);
  const { selectedTemplate, applyTemplateColor } = useTemplateSettings();
  const { updateSetting } = useCustomizationCommands();
  return { accentColor, selectedTemplate, updateSetting, applyTemplateColor };
}

export function useSectionLayout() {
  const sectionOrder = useDesignSelector(selectSectionOrder);
  const hiddenSections = useDesignSelector(selectHiddenSections);
  const { reorderSections, toggleSectionVisibility, resetSectionLayout } = useEditorCommands();
  const moveSectionUp = useCallback((index) => {
    if (index > 1) return reorderSections(index, index - 1);
  }, [reorderSections]);
  const moveSectionDown = useCallback((index) => {
    if (index > 0 && index < sectionOrder.length - 1) return reorderSections(index, index + 1);
  }, [reorderSections, sectionOrder.length]);
  return { sectionOrder, hiddenSections, moveSectionUp, moveSectionDown, toggleSectionVisibility, resetSectionLayout };
}

export function useSectionContentFlags() {
  return useDesignSelector(selectSectionContentFlags);
}
