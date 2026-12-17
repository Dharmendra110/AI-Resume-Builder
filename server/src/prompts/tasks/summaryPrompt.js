import { AI_LIMITS } from "../../constants/aiTasks.js";

export function summaryPrompt({
  resume,
  targetRole,
  tone,
}) {
  return {
    instructions: `
Generate a professional resume summary.

REQUIREMENTS:

- Maximum ${AI_LIMITS.summary} characters.
- Prefer 2 to 4 concise sentences.
- Highlight the strongest documented qualifications.
- Prioritize facts relevant to the target role.
- Preserve the candidate's actual career stage.

For a fresher:
- Focus on education, projects, training and demonstrated skills.
- Do not claim professional employment without evidence.

For an experienced candidate:
- Focus on documented professional responsibilities
  and relevant technical contributions.
- Do not invent years of experience.

Do not claim expertise, leadership or measurable
business impact unless supported by the resume.

Return exactly:

{
  "summary": "Professional resume summary",
  "reason": "Brief explanation of the improvements"
}
`.trim(),

    input: {
      resume,
      targetRole,
      tone,
    },
  };
}

export default summaryPrompt;