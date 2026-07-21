// config/gemini.js

import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY Missing");
}

export const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);