import {
  LayoutTemplate,
  Type,
  Palette,
  Ruler,
  ListOrdered,
} from "lucide-react";

export const CUSTOMIZATION_SECTIONS = [
  {
    id: "template",
    label: "Template",
    description: "Choose your resume design.",
    icon: LayoutTemplate,
  },

  {
    id: "typography",
    label: "Typography",
    description: "Customize fonts and text sizes.",
    icon: Type,
  },

  {
    id: "colors",
    label: "Colors",
    description: "Choose your resume accent color.",
    icon: Palette,
  },

  {
    id: "spacing",
    label: "Spacing",
    description: "Adjust margins and document spacing.",
    icon: Ruler,
  },

  {
    id: "sections",
    label: "Sections",
    description: "Manage section order and visibility.",
    icon: ListOrdered,
  },
];

export const DEFAULT_CUSTOMIZATION_SECTION =
  "template";