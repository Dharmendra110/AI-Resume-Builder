import { ATS_LIMITS } from "../../constants/ats.js";

const messages = {
  full_name: "Add your full name in Personal Information.",

  email: "Provide a valid professional email address.",

  phone: "Add a reachable contact number.",

  job_title: "Specify your target professional role.",

  summary: "Write a concise summary of your actual qualifications.",

  education: "Complete your education details.",

  skills: "List your relevant verified skills.",

  projects: "Describe a relevant project or internship.",

  experience: "Complete your work experience details.",

  template: "Choose a supported resume template.",

  reading_order:
    "Consider a simpler template and verify exported PDF text order.",

  font_size: "Consider a readable body font size.",

  font_family: "Use a common professional font.",

  page_margin: "Review the resume page margins.",

  line_height: "Adjust line spacing for readability.",

  page_size: "Check the configured page size.",

  section_order: "Keep personal information at the beginning.",

  summary_length: "Keep the professional summary concise and informative.",

  descriptions: "Add factual project or experience descriptions.",

  action_verbs:
    "Use appropriate action verbs to describe actual contributions.",

  bullet_length: "Review unusually short or lengthy bullet points.",

  duplicate_bullets:
    "Remove repeated descriptions and duplicate bullet points.",
};

export function buildATSRecommendations(categories) {
  const recommendations = [];

  for (const category of categories) {
    for (const check of category.checks ?? []) {
      if (check.passed) continue;

      recommendations.push({
        id: `${category.id}:${check.id}`,

        category: category.id,

        priority: category.id === "completeness" ? "high" : "medium",

        message: messages[check.id] ?? `Review ${check.label.toLowerCase()}.`,
      });
    }
  }

  const skills = categories.find((item) => item.id === "skills");

  for (const skill of skills?.required?.missing ?? []) {
    recommendations.push({
      id: `required:${skill}`,
      category: "skills",
      priority: "high",

      message: `Required skill "${skill}" was not detected. Include it only if you genuinely possess it; otherwise consider it a learning gap.`,
    });
  }

  for (const skill of skills?.preferred?.missing ?? []) {
    recommendations.push({
      id: `preferred:${skill}`,
      category: "skills",
      priority: "low",

      message: `Review whether you have experience with the preferred skill "${skill}".`,
    });
  }

  const keywords = categories.find((item) => item.id === "keywords");

  const alreadyReported = new Set([
    ...(skills?.required?.missing ?? []),
    ...(skills?.preferred?.missing ?? []),
  ]);

  for (const keyword of keywords?.missing ?? []) {
    if (alreadyReported.has(keyword)) {
      continue;
    }

    recommendations.push({
      id: `keyword:${keyword}`,
      category: "keywords",
      priority: "medium",

      message: `Review the relevance of "${keyword}" and mention it only when supported by your actual experience.`,
    });
  }

  const priorityOrder = {
    high: 0,
    medium: 1,
    low: 2,
  };

  return recommendations
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    .slice(0, ATS_LIMITS.maxRecommendations);
}
