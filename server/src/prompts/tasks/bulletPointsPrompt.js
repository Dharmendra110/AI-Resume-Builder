import { AI_LIMITS } from "../../constants/aiTasks.js";

export function bulletPointsPrompt({ section, item, targetRole, tone }) {
  const sectionInstructions =
    section === "experience"
      ? `
Focus on documented professional responsibilities,
technical contributions and collaboration.

Preserve the actual role and level of responsibility.
Do not invent leadership, ownership or business outcomes.
`
      : `
Focus on implemented project features, technologies,
technical decisions and actual contributions.

Do not present an academic or personal project as employment.
Do not invent deployment status, active users or production scale.
`;

  return {
    instructions: `
Generate professional resume bullet points.

${sectionInstructions}

REQUIREMENTS:

- Generate 1 to ${AI_LIMITS.bulletPoints} bullets.
- Maximum ${AI_LIMITS.bulletLength} characters per bullet.
- Use one meaningful contribution per bullet.
- Begin with an appropriate action verb.
- Avoid repeated responsibilities.
- Include technologies only when supplied in the source.
- Include outcomes only when documented.
- Never invent metrics.
- Do not include bullet symbols.
- Generate fewer bullets when source evidence is limited.

Prefer this structure when supported:

Action + contribution + technology or method + documented outcome.

Return exactly:

{
  "bullets": [
    "Professional bullet point"
  ],
  "reason": "Brief explanation"
}
`.trim(),

    input: {
      section,
      item,
      targetRole,
      tone,
    },
  };
}

export default bulletPointsPrompt;
