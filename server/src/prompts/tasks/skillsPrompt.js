import { AI_LIMITS } from "../../constants/aiTasks.js";

export function skillsPrompt({ resume, targetRole, jobDescription }) {
  return {
    instructions: `
Identify relevant additional resume skills.

Separate the suggestions into two types:

SUPPORTED:
The supplied resume explicitly mentions the skill
in education, projects, experience or achievements.

LEARNING_RECOMMENDATION:
The skill may be useful for the target role but
the resume does not establish candidate experience.

REQUIREMENTS:

- Return at most ${AI_LIMITS.skillSuggestions} suggestions.
- Do not repeat existing skills or their common aliases.
- Use technical, soft or tools as the category.
- For supported suggestions, quote a short piece of
  relevant source evidence.
- Do not treat the target job title as evidence.
- Do not treat the job description as candidate evidence.
- Do not infer MongoDB experience from Node.js.
- Do not infer React experience from JavaScript alone.
- Do not infer Docker experience from deployment alone.
- Mark uncertain suggestions as learning_recommendation.

Return exactly:

{
  "suggestions": [
    {
      "skill": "Skill name",
      "category": "technical",
      "status": "supported",
      "evidence": "Relevant source evidence",
      "reason": "Why the skill is relevant"
    }
  ]
}
`.trim(),

    input: {
      resume,
      targetRole,
      jobDescription,
    },
  };
}

export default skillsPrompt;
