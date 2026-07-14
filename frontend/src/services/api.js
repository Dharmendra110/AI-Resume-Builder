import { ENDPOINTS } from "./endpoint";
import { sanitizeResumePayload } from "../utils/payload";

export const refineResumeAPI = async (resumeData) => {
  try {
    const response = await fetch(ENDPOINTS.REFINE_RESUME, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(sanitizeResumePayload(resumeData)),
    });

    if (!response.ok) throw new Error("AI refinement failed");
    return await response.json(); 
    // Target return format: { success: true, data: { optimizedResumeDataObject } }
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};