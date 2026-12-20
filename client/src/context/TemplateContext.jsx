import { useMemo } from "react";
import { useEditorField, useEditorCommands } from "../hooks/useEditorState.js";

import { TEMPLATES, getTemplateById } from "../constants/templates.js";

import { toLegacyTemplate } from "../utils/legacyResume.js";

import { TemplateContext } from "./templateContextValue.js";

const TemplateProvider = ({ children }) => {
  const template = useEditorField("template");

  const customization = useEditorField("customization");

  const { setTemplate, updateCustomization, resetCustomization } =
    useEditorCommands();
  const value = useMemo(
    () => ({
      // Old components still use template1/template2
      template: toLegacyTemplate(template),

      // New template ID
      selectedTemplate: template,

      // Selected template details
      templateDetails: getTemplateById(template),

      // All available template configurations
      templates: TEMPLATES,

      // Template selection
      setTemplate,

      // Customization
      customization: customization,

      updateCustomization,
      resetCustomization,
    }),
    [
      template,
      customization,
      setTemplate,
      updateCustomization,
      resetCustomization,
    ],
  );

  return (
    <TemplateContext.Provider value={value}>
      {children}
    </TemplateContext.Provider>
  );
};

export default TemplateProvider;
