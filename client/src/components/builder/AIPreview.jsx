import React, { useContext, useState } from "react";
import { ResumeContext } from "../../context/ResumeContext";
import { TemplateContext } from "../../context/TemplateContext";
import ResumePreview from "../../pages/ResumePreview";

import { generateAIResume } from "../../services/aiService";
import { sanitizeResumePayload } from "../../utils/payload";

function AIPreview() {
  const { resumeData, resumeType } = useContext(ResumeContext);
  const { template } = useContext(TemplateContext);

  const [aiPreviewData, setAiPreviewData] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  const handleGenerateAIResume = async () => {
    try {
      setLoadingAI(true);

      // Prepare payload
      const payload = sanitizeResumePayload(
        resumeData,
        template,
        resumeType
      );

      // API Call
      const data = await generateAIResume(payload);

      setAiPreviewData(data);
    } catch (err) {
      console.error("AI Generation Error:", err);

      alert(
        "AI enhancement failed. Please make sure backend is running."
      );
    } finally {
      setLoadingAI(false);
    }
  };

  // Loading

  if (loadingAI) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <div className="text-center">
          <div className="border-4 border-purple-500 border-t-transparent rounded-full w-12 h-12 animate-spin mx-auto mb-4"></div>

          <h3 className="text-xl font-semibold">
            ✨ AI is refining your resume...
          </h3>
        </div>
      </div>
    );
  }

  // Initial Screen

  if (!aiPreviewData) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="text-center max-w-md bg-white p-8 rounded-xl shadow-md border">

          <h2 className="text-2xl font-bold mb-2">
            ✨ Let AI Improve Your Resume
          </h2>

          <p className="text-gray-600 mb-6">
            Generate an ATS optimized resume using AI.
          </p>

          <button
            onClick={handleGenerateAIResume}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg cursor-pointer"
          >
            Generate with AI
          </button>

        </div>
      </div>
    );
  }

  // AI Preview

  return <ResumePreview data={aiPreviewData} />;
}

export default AIPreview;