import { ai } from "../config/aiConfig.js";

export const promptRefineHandler = async (req, res) => {
  const { personalInfo, education, experience, projects, skills } = req.body;

  // Structural boundary mapping validation check
  if (!personalInfo) {
    return res.status(400).json({ success: false, message: "Missing required resume context payload data." });
  }

  const systemInstruction = `
    You are an expert technical resume architect and elite corporate recruiter.
    Your mission is to evaluate and refine the incoming JSON payload to maximize structural clarity, action verbs metrics, and professional tone.

    CRITICAL INSTRUCTIONS:
    1. Retain the exact original JSON schema and structure. Never change, rename, or omit any object keys.
    2. Enhance 'personalInfo.summary', 'experience[].desc', and 'projects[].desc' strings using impactful industry keywords and action-oriented verbs.
    3. Keep all text expansions precise and strictly under 200 characters per text field/block.
    4. Provide ONLY the valid raw JSON object. Do not wrap the code in markdown enclosures like \`\`\`json.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { 
          role: 'user', 
          parts: [{ text: JSON.stringify({ personalInfo, education, experience, projects, skills }) }] 
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json"
      }
    });

    // Parse verified text straight into data objects
    const refinedData = JSON.parse(response.text);

    res.status(200).json({
      success: true,
      data: refinedData
    });
  } catch (error) {
    console.error("Gemini Execution Error:", error);
    res.status(500).json({
      success: false,
      error: "AI Refinement dynamic execution failed",
      details: error.message
    });
  }
};