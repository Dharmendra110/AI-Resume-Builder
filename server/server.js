import app from "./app.js";

const PORT = 8138;

app.listen(PORT, () => {

    console.log(`Server Running ${PORT}`);

});










// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import { GoogleGenerativeAI } from "@google/generative-ai";

// dotenv.config();

// const app = express();

// app.use(cors());
// app.use(express.json());

// // Verify API Key availability
// if (!process.env.GEMINI_API_KEY) {
//   console.error("⚠️ GEMINI_API_KEY is not defined in .env file!");
// }

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// // --------------------------list Models-----------------------------
// app.get("/list-models", async (req, res) => {
//   try {
//     // Fetch available models from Google API
//     const response = await fetch(
//       `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`,
//     );
//     const data = await response.json();

//     // Filter only models that support content generation
//     const availableModels = data.models
//       ? data.models
//           .filter((m) =>
//             m.supportedGenerationMethods.includes("generateContent"),
//           )
//           .map((m) => m.name.replace("models/", ""))
//       : data;

//     res.json(availableModels);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// //----------------------------------------------------------------------
// async function generateWithFallback(prompt, generationConfig = {}) {
//   // Updated with currently active models from your available list
//   const modelsToTry = [
//     "gemini-flash-latest",
//     "gemini-3.5-flash",
//     "gemini-3-flash-preview",
//     "gemini-2.0-flash",
//   ];

//   let lastError;
//   for (const modelName of modelsToTry) {
//     try {
//       const model = genAI.getGenerativeModel({
//         model: modelName,
//         generationConfig,
//       });
//       const result = await model.generateContent(prompt);
//       return result;
//     } catch (err) {
//       console.warn(
//         `⚠️ Model ${modelName} failed (${err.status || err.message}). Trying next...`,
//       );
//       lastError = err;
//     }
//   }
//   throw lastError;
// }
// //----------------------------------------------------------------------

// app.get("/", (req, res) => {
//   res.send("backend working");
// });

// app.get("/test-ai", async (req, res) => {
//   try {
//     // const model = genAI.getGenerativeModel({
//     //   model: "gemini-2.5-flash"

//     // });

//     const result = await generateWithFallback("Say hello");
//     const text = result.response.text();

//     res.send(text);
//   } catch (err) {
//     console.error("TEST ERROR:", err);
//     res.status(500).send(`AI TEST FAILED:${err.message}`);
//   }
// });

// app.post("/analyze", async (req, res) => {
//   try {
//     const {
//       personalInfo = {},
//       education = [],
//       skills = {},
//       projects = [],
//       experience = {},
//       certifications = [],
//       template = "template1",
//       type: resumeType = "fresher",
//     } = req.body;

//     const prompt = `
// You are an expert ATS Resume Reviewer and Professional Resume Writer.

// TASK:
// Analyze the resume data and improve it professionally.

// RULES:
// 1. Return ONLY valid JSON.
// 2. Do NOT return markdown.
// 3. Do NOT use backticks.
// 4. Keep the exact JSON structure.
// 5. Do not remove any existing information.
// 6. Improve grammar, clarity, professionalism, and ATS optimization.
// 7. Professional Summary should be 3-5 strong sentences.
// 8. Project descriptions should focus on:
//    - Impact
//    - Features built
//    - Technologies used
//    - Problem solved
// 9. Work Experience descriptions should:
//    - Use action verbs
//    - Be achievement oriented
//    - Sound professional
// 10. Skills should be organized correctly into:
//     - technical
//     - soft
//     - tools
// 11. Use the selected template as guidance for tone and organization:
//     - template1 => Classic
//     - template2 => Modern
// 12. Use resumeType as additional guidance for whether this is a fresher/experienced resume.
// 13. If data is missing, keep it unchanged.
// 14. Do not invent fake companies, projects, dates, certifications, or personal information.
// 15. Improve wording only.

// OUTPUT FORMAT:

// {
//   "personalInfo": {
//     "fullName": "",
//     "email": "",
//     "phone": "",
//     "location": "",
//     "github": "",
//     "linkedin": "",
//     "summary": ""
//   },
//   "education": [],
//   "skills": {
//     "technical": [],
//     "soft": [],
//     "tools": []
//   },
//   "projects": [],
//   "experience": {},
//   "certifications": []
// }

// RESUME CONTEXT:
// Selected template: ${template}
// Resume type: ${resumeType}

// RESUME DATA:
// ${JSON.stringify(
//   {
//     personalInfo,
//     education,
//     skills,
//     projects,
//     experience,
//     certifications,
//   },
//   null,
//   2,
// )}
// `;

//     //  const model = genAI.getGenerativeModel({
//     //     model: "gemini-2.5-flash",
//     //     generationConfig: {
//     //       responseMimeType: "application/json"
//     //     }
//     //   });

//     const result = await generateWithFallback(prompt, {
//       responseMimeType: "application/json",
//     });

//     if (!result || !result.response) {
//       throw new Error("No response from Gemini");
//     }

//     const text = result.response.text();
//     const parsed = JSON.parse(text);

//     res.json(parsed);
//   } catch (err) {
//     console.error("❌ FINAL ERROR:", err);
//     res.status(500).json({
//       success: false,
//       message: "AI failed, returning fallback",
//       error: err.message,
//       data: req.body,
//     });
//   }
// });

// const PORT = 8138;
// app.listen(PORT, () => {
//   console.log(` Server running on port ${PORT}`);
// });
