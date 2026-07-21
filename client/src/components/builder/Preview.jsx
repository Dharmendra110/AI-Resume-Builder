import React, { useState, useContext, useRef } from "react";
import ResumePreview from "../../pages/ResumePreview";
import AIPreview from "./AIPreview"; // 👈 Ensure un-commented
import Button from "../../ui/Button";
import { useReactToPrint } from "react-to-print";
import { ResumeContext } from "../../context/ResumeContext";

const PreviewPage = () => {
  const [mode, setMode] = useState("preview");
  const contentRef = useRef(null);

  const handleExport = useReactToPrint({ contentRef, documentTitle: "resume" });

  return (
    <div>
      {/* TOP BAR */}
      <div className="sticky top-2 m-2 flex justify-between items-center mb-4 bg-white p-4 rounded-xl shadow ">
        {/* MODE SWITCH BUTTONS */}
        <div className="flex gap-3">
          <Button
            onClick={() => setMode("preview")}
            className={
              mode === "preview"
                ? "bg-blue-600 hover:bg-blue-700 cursor-pointer text-white"
                : "cursor-pointer"
            }
          >
            Preview
          </Button>

          <Button
            onClick={() => setMode("ai")}
            className={
              mode === "ai"
                ? "bg-purple-600 hover:bg-purple-700 cursor-pointer text-white"
                : "cursor-pointer"
            }
          >
            AI Preview
          </Button>
        </div>

        {/* RIGHT BUTTONS */}
        <div className="flex items-center gap-3">
          <Button onClick={handleExport}>Export PDF</Button>
        </div>
      </div>

      {/* PREVIEW CONTAINER */}
      <div
        ref={contentRef}
        id="resume-preview"
        className="bg-gray-100 p-4 rounded-xl min-h-[600px]"
      >
        {mode === "preview" ? <ResumePreview /> : <AIPreview />}
      </div>
    </div>
  );
};

export default PreviewPage;