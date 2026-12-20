import { useMemo } from "react";
import { TEMPLATES } from "../constants/templates.js";
import {
  selectLegacyTemplate, selectTemplateId, selectSelectedTemplate, selectCustomization,
} from "../features/templates/customizationSelectors.js";
import { useDesignSelector } from "./useCustomizationSelectors.js";
import { useEditorCommands } from "./useEditorState.js";

// Compatibility for consumers of the former TemplateContext value.
export default function useTemplate() {
  const template = useDesignSelector(selectLegacyTemplate);
  const selectedTemplate = useDesignSelector(selectTemplateId);
  const templateDetails = useDesignSelector(selectSelectedTemplate);
  const customization = useDesignSelector(selectCustomization);
  const { setTemplate, updateCustomization, resetCustomization } = useEditorCommands();
  return useMemo(() => ({
    template, selectedTemplate, templateDetails, templates: TEMPLATES,
    customization, setTemplate, updateCustomization, resetCustomization,
  }), [template, selectedTemplate, templateDetails, customization, setTemplate, updateCustomization, resetCustomization]);
}
