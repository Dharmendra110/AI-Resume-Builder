import { genAI } from "../config/gemini.js";

export async function generateWithFallback(
  prompt,
  generationConfig = {}
) {
  const models = [
    "gemini-flash-latest",
    "gemini-3.5-flash",
    "gemini-3-flash-preview",
    "gemini-2.0-flash",
  ];

  let lastError;

  for (const modelName of models) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig,
      });

      return await model.generateContent(prompt);
    } catch (err) {
      console.warn(`${modelName} failed`);

      lastError = err;
    }
  }

  throw lastError;
}