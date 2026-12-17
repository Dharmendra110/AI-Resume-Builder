import ClassicTemplate from "./templates/ClassicTemplate.jsx";
import ModernTemplate from "./templates/ModernTemplate.jsx";
import MinimalTemplate from "./templates/MinimalTemplate.jsx";
import DeveloperTemplate from "./templates/DeveloperTemplate.jsx";
import FresherTemplate from "./templates/FresherTemplate.jsx";
import ExecutiveTemplate from "./templates/ExecutiveTemplate.jsx";

import {
  normalizeTemplateId,
} from "../../constants/templates.js";

export const TEMPLATE_REGISTRY = {
  classic: {
    id: "classic",
    variant: "classic",
    component: ClassicTemplate,
  },

  modern: {
    id: "modern",
    variant: "modern",
    component: ModernTemplate,
  },

  minimal: {
    id: "minimal",
    variant: "minimal",
    component: MinimalTemplate,
  },

  developer: {
    id: "developer",
    variant: "developer",
    component: DeveloperTemplate,
  },

  fresher: {
    id: "fresher",
    variant: "fresher",
    component: FresherTemplate,
  },

  executive: {
    id: "executive",
    variant: "executive",
    component: ExecutiveTemplate,
  },
};

export function resolveResumeTemplate(id) {
  const normalizedId =
    normalizeTemplateId(id);

  return (
    TEMPLATE_REGISTRY[normalizedId] ??
    TEMPLATE_REGISTRY.classic
  );
}

export function getAvailableTemplates() {
  return Object.keys(TEMPLATE_REGISTRY);
}