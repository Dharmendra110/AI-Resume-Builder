import React, { useContext } from "react";
import { ResumeContext } from "../../context/ResumeContext";
import TemplateOne from "../../components/templates/TemplateOne";

const AIResumePreview = () => {
  const { resumeData } = useContext(ResumeContext);

  return (
    <div className="relative w-full border-2 border-purple-400 rounded-2xl p-2 bg-gradient-to-br from-purple-50/30 to-indigo-50/20 shadow-xl">
      {/* AI Sparkle Badge */}
      <div className="absolute -top-3 left-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md animate-pulse">
        ✨ AI OPTIMIZED LAYOUT
      </div>
      
      <div className="mt-2 opacity-95">
        <TemplateOne />
      </div>
    </div>
  );
};

export default AIResumePreview;