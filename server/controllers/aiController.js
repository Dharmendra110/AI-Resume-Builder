import { generateWithFallback } from "../services/geminiService.js";
import { buildResumePrompt } from "../prompts/resumePrompt.js";

export const analyzeResume = async (req, res) => {
  try {

    const {
      personalInfo = {},
      education = [],
      skills = {},
      projects = [],
      experience = {},
      certifications = [],
      template = "template1",
      type = "fresher",
    } = req.body;

    const prompt = buildResumePrompt(
      {
        personalInfo,
        education,
        skills,
        projects,
        experience,
        certifications,
      },
      template,
      type
    );

    const result = await generateWithFallback(prompt, {
      responseMimeType: "application/json",
    });

    const parsed = JSON.parse(
      result.response.text()
    );

    res.json(parsed);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success:false,
      message:err.message
    });

  }
};


//  Testing for ai working
export const testAI = async (req, res) => {
  try {
    const result = await generateWithFallback("Say Hello");

    res.send(result.response.text());
  } catch (err) {
    console.log(err);

    res.status(500).send(err.message);
  }
};

// For ai model checking

export const listModels = async (req, res) => {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
    );

    const data = await response.json();

    const models = data.models
      ? data.models
          .filter((m) =>
            m.supportedGenerationMethods.includes("generateContent")
          )
          .map((m) => m.name.replace("models/", ""))
      : [];

    res.json(models);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};