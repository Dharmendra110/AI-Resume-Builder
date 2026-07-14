import React, { useState, useContext, useRef } from "react";
import ResumePreview from "./preview/ResumePreview";
import AIResumePreview from "./preview/AIResumePreview";
import Button from "../ui/Button";
import { useReactToPrint } from "react-to-print";
import { refineResumeAPI } from "../services/api";
import { ResumeContext } from "../context/ResumeContext";
import { dummyData } from "../utils/dummyData";

const PreviewPage = () => {
  const [mode, setMode] = useState("preview");
  const [loading, setLoading] = useState(false);

  const { resumeData, setResumeData } = useContext(ResumeContext);
  const contentRef = useRef(null);

  const handleExport = useReactToPrint({ contentRef, documentTitle: "resume" });

  const handleAIEnhance = async () => {
    try {
      setLoading(true);

      const res = await refineResumeAPI(resumeData);

      if (res?.data) {
        setResumeData(res.data);
        setMode("ai"); // auto switch to AI preview
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/*  TOP BAR */}
      <div className="flex justify-between items-center mb-4 bg-white p-3 rounded-xl shadow">
        {/* LEFT BUTTONS */}
        <div className="flex gap-3">
          <Button
            onClick={() => setResumeData(dummyData)}
            className="bg-green-600 text-white hover:bg-green-700 cursor-pointer"
          >
            Fill Dummy Data
          </Button>
          <Button
            onClick={() => setMode("preview")}
            className={
              mode === "preview"
                ? "bg-blue-600 hover:bg-blue-700 cursor-pointer text-white"
                : ""
            }
          >
            Preview
          </Button>

          {/* <Button
            onClick={() => setMode("ai")}
            className={mode === "ai" ? "bg-purple-600 text-white" : ""}
          >
            AI Preview
          </Button> */}
        </div>

        {/* RIGHT BUTTONS */}
        <div className="flex gap-3">
          {/* AI BUTTON */}
          <button
            onClick={handleAIEnhance}
            disabled={loading}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 
            hover:from-purple-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg shadow  cursor-pointer"
          >
            {loading ? "Improving..." : "Improve Resume with AI"}
          </button>

          {/* EXPORT */}
          <Button onClick={handleExport}>Export PDF</Button>
        </div>
      </div>

      {/* PREVIEW AREA */}
      <div
        ref={contentRef}
        id="resume-preview"
        className="bg-gray-100 p-4 rounded-xl min-h-[600px]"
      >
        {mode === "preview" ? <ResumePreview /> : <AIResumePreview />}
      </div>
    </div>
  );
};

export default PreviewPage;
