import React, { useContext } from "react";
import { ResumeContext } from "../../context/ResumeContext";
import TemplateOne from "../../components/templates/TemplateOne";

const ResumePreview = ({ templateId = "template1" }) => {
  const { resumeData } = useContext(ResumeContext);

  const renderTemplate = () => {
    switch (templateId) {
      case "template1":
        return <TemplateOne />;
      default:
        return <TemplateOne />;
    }
  };

  return <div className="w-full bg-white rounded-lg p-1 shadow-inner">{renderTemplate()}</div>;
};

export default ResumePreview;