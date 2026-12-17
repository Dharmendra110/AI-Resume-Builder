export function improveTextPrompt({
  section,
  text,
  resumeType,
  targetRole,
  tone,
  maxLength,
}) {
  return {
    instructions: `
Improve the supplied resume text.

Preserve all original factual information.

Requirements:

- Use professional and concise language.
- Preserve the original meaning.
- Do not add achievements or technologies.
- Do not invent metrics.
- Do not modify the experience level.
- Use the selected tone appropriately.
- Do not exceed ${maxLength} characters.
- For descriptions, use clear bullet-friendly
  sentences when appropriate.

Return only:

{
  "text": "Improved text"
}
`,

    input: {
      section,
      text,
      resumeType,
      targetRole,
      tone,
    },
  };
}

export default improveTextPrompt;
