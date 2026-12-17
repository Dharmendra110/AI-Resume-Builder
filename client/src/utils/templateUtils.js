import {
  TEMPLATES,
  getTemplateById,
  normalizeTemplateId,
} from "../constants/templates.js";

import {
  DEFAULT_CUSTOMIZATION,
} from "../constants/customization.js";

export function filterTemplates(
  templates = TEMPLATES,
  {
    search = "",
    category = "all",
  } = {}
) {
  const query = search.trim().toLowerCase();

  return templates.filter((template) => {
    const searchableText = [
      template.name,
      template.category,
      template.description,
      ...(template.recommendedFor ?? []),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      searchableText.includes(query);

    const matchesCategory =
      category === "all" ||
      template.category === category;

    return matchesSearch && matchesCategory;
  });
}

export function getTemplateDefaults(id) {
  const template = getTemplateById(id);

  return {
    ...DEFAULT_CUSTOMIZATION,

    accentColor: template.accentColor,
  };
}

// Prepare gallery preview without mutating source data

export function createTemplatePreviewData(
  resume,
  templateId,
  {
    useDefaultColor = false,
  } = {}
) {
  const id = normalizeTemplateId(templateId);

  return {
    ...resume,

    template: id,

    customization: {
      ...DEFAULT_CUSTOMIZATION,
      ...resume.customization,

      ...(useDefaultColor && {
        accentColor:
          getTemplateById(id).accentColor,
      }),
    },
  };
}

// Create a small, safe template update

export function getTemplatePatch(
  resume,
  templateId,
  {
    useDefaultColor = false,
  } = {}
) {
  const preview = createTemplatePreviewData(
    resume,
    templateId,
    {
      useDefaultColor,
    }
  );

  return {
    template: preview.template,

    customization: preview.customization,
  };
}