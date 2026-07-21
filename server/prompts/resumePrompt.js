// prompts/resumePrompt.js

export const buildResumePrompt = (
  resumeData,
  template,
  resumeType
) => {
  return `
You are an expert ATS Resume Reviewer and Professional Resume Writer.

TASK:
Analyze the resume data and improve it professionally.

RULES:
1. Return ONLY valid JSON.
2. Do NOT return markdown.
3. Do NOT use backticks.
4. Keep the exact JSON structure.
5. Do not remove any existing information.
6. Improve grammar, clarity, professionalism, and ATS optimization.
7. Professional Summary should be 3-5 strong sentences.
8. Project descriptions should focus on:
   - Impact
   - Features built
   - Technologies used
   - Problem solved
9. Work Experience descriptions should:
   - Use action verbs
   - Be achievement oriented
   - Sound professional
10. Skills should be organized correctly into:
    - technical
    - soft
    - tools
11. Use the selected template as guidance for tone and organization:
    - template1 => Classic
    - template2 => Modern
12. Use resumeType as additional guidance for whether this is a fresher/experienced resume.
13. If data is missing, keep it unchanged.
14. Do not invent fake companies, projects, dates, certifications, or personal information.
15. Improve wording only.

OUTPUT FORMAT:

{
  "personalInfo": {
    "fullName": "",
    "email": "",
    "phone": "",
    "location": "",
    "github": "",
    "linkedin": "",
    "summary": ""
  },
  "education": [],
  "skills": {
    "technical": [],
    "soft": [],
    "tools": []
  },
  "projects": [],
  "experience": {},
  "certifications": []
}

RESUME CONTEXT:

Selected template: ${template}

Resume type: ${resumeType}

RESUME DATA:

${JSON.stringify(resumeData, null, 2)}

`;
};