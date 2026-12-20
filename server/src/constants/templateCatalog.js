import { TEMPLATE_IDS, TEMPLATE_COLORS } from "./resume.js";

const metadata = [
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
    atsFriendly: true,
  },
];


export function getTemplateCatalog() {
  return TEMPLATE_IDS.map((id) => {
    const item = metadata.find((entry) => entry.id === id);
    if (!item) throw new Error("Missing template catalog metadata: " + id);
    return { ...item, recommendedFor: [...item.recommendedFor], accentColor: TEMPLATE_COLORS[id] };
  });
}
