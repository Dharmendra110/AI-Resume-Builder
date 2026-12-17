import { AI_LIMITS } from "../../constants/aiTasks.js";

export function tailorResumePrompt({
  resume,
  targetRole,
  jobDescription,
  tone,
}) {
  return {
    instructions: `
Tailor the resume to the supplied job description.

PROCESS:

1. Identify relevant job requirements.
2. Identify actual supporting resume facts.
3. Suggest improvements to existing text.
4. Report requirements not supported by the resume.

RULES:

- Return at most ${AI_LIMITS.tailoringSuggestions} suggestions.
- Only modify summary or existing description fields.
- Allowed description sections:
  education, experience, projects, achievements.
- Use existing item identifiers.
- Do not invent item identifiers.
- For summary, use an empty itemId and field "summary".
- For other sections, use field "description".
- Summary must not exceed ${AI_LIMITS.summary} characters.
- Descriptions must not exceed ${AI_LIMITS.description} characters.
- Do not modify personal information, employment dates,
  qualifications, company names, titles or template settings.
- Do not add missing job skills as if already possessed.
- Return missing requirements separately.
- Each suggestion must preserve the original facts.

Return exactly:

{
  "suggestions": [
    {
      "section": "summary",
      "itemId": "",
      "field": "summary",
      "suggestedText": "Improved text",
      "reason": "Reason for improvement",
      "evidence": "Supporting resume information"
    }
  ],
  "missingRequirements": [],
  "overview": "Concise tailoring overview"
}
`.trim(),

    input: {
      resume,
      targetRole,
      jobDescription,
      tone,
    },
  };
}

export default tailorResumePrompt;
