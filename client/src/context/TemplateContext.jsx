import { useMemo } from "react";

import useResume from "../hooks/useResume.js";

import { TEMPLATES, getTemplateById } from "../constants/templates.js";

import { toLegacyTemplate } from "../utils/legacyResume.js";

import { TemplateContext } from "./templateContextValue.js";

const TemplateProvider = ({ children }) => {
  const { resume, setTemplate, updateCustomization, resetCustomization } =
    useResume();

  const value = useMemo(
    () => ({
      // Old components still use template1/template2
      template: toLegacyTemplate(resume.template),

      // New template ID
      selectedTemplate: resume.template,

      // Selected template details
      templateDetails: getTemplateById(resume.template),

      // All available template configurations
      templates: TEMPLATES,

      // Template selection
      setTemplate,

      // Customization
      customization: resume.customization,

      updateCustomization,
      resetCustomization,
    }),
    [
      resume.template,
      resume.customization,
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
