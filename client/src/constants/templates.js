export const DEFAULT_TEMPLATE = "classic";

export const TEMPLATES = [
  {
    id: "classic",
    name: "Classic ATS",
    category: "traditional",
    description:
      "A structured, traditional resume with clear headings and readable typography.",
    recommendedFor: [
      "General Applications",
      "Corporate Roles",
    ],
    accentColor: "#111827",
    atsFriendly: true,
  },

  {
    id: "modern",
    name: "Modern",
    category: "professional",
    description:
      "A contemporary resume with accent styling and a clean professional layout.",
    recommendedFor: [
      "IT Professionals",
      "Business Roles",
    ],
    accentColor: "#4f46e5",
    atsFriendly: true,
  },

  {
    id: "minimal",
    name: "Minimal",
    category: "professional",
    description:
      "An elegant, distraction-free resume with subtle typography and balanced spacing.",
    recommendedFor: [
      "Design",
      "General Professionals",
    ],
    accentColor: "#475569",
    atsFriendly: true,
  },

  {
    id: "developer",
    name: "Developer",
    category: "technical",
    description:
      "A technical resume designed to highlight programming skills, projects and engineering experience.",
    recommendedFor: [
      "Frontend Developer",
      "Backend Developer",
      "Full Stack Developer",
    ],
    accentColor: "#0369a1",
    atsFriendly: true,
  },

  {
    id: "fresher",
    name: "Fresher",
    category: "entry-level",
    description:
      "A fresh and readable design for graduates, students and entry-level candidates.",
    recommendedFor: [
      "Students",
      "Graduates",
      "Internships",
    ],
    accentColor: "#047857",
    atsFriendly: true,
  },

  {
    id: "executive",
    name: "Executive",
    category: "leadership",
    description:
      "A refined resume with strong typography for senior professionals and leadership roles.",
    recommendedFor: [
      "Managers",
      "Senior Professionals",
      "Leadership Roles",
    ],
    accentColor: "#1e293b",
    atsFriendly: true,
  },
];

export const TEMPLATE_CATEGORIES = [
  { label: "All Templates", value: "all" },
  { label: "Traditional", value: "traditional" },
  { label: "Professional", value: "professional" },
  { label: "Technical", value: "technical" },
  { label: "Entry Level", value: "entry-level" },
  { label: "Leadership", value: "leadership" },
];

export const LEGACY_TEMPLATE_MAP = {
  template1: "classic",
  template2: "modern",
};

export function normalizeTemplateId(id) {
  const mappedId =
    Object.hasOwn(LEGACY_TEMPLATE_MAP, id)
      ? LEGACY_TEMPLATE_MAP[id]
      : id;

  return TEMPLATES.some(
    (template) => template.id === mappedId
  )
    ? mappedId
    : DEFAULT_TEMPLATE;
}

export function getTemplateById(id) {
  const normalizedId = normalizeTemplateId(id);

  return TEMPLATES.find(
    (template) => template.id === normalizedId
  );
}