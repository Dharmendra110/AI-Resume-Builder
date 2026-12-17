import { GoogleGenAI } from "@google/genai";

import { env } from "./env.js";

import ApiError from "../utils/ApiError.js";

let client = null;

export function getGeminiClient() {
  if (!env.AI_ENABLED || !env.GEMINI_API_KEY) {
    throw new ApiError(
      503,
      "AI service is currently disabled.",
      [],
      "AI_UNAVAILABLE",
    );
  }

  if (!client) {
    client = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
    });
  }

  return client;
}
