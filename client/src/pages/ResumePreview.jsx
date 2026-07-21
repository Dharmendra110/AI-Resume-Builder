import React, { useContext } from "react";
import { TemplateContext } from "../context/TemplateContext";
import TemplateOne from "../components/templates/TemplateOne";
import TemplateTwo from "../components/templates/TemplateTwo";

const ResumePreview = ({ data }) => {
  const { template } = useContext(TemplateContext);

  const renderTemplate = () => {
    switch (template) {
      case "template2":
        return <TemplateTwo data={data} />;
      case "template1":
      default:
        return <TemplateOne data={data} />;
    }
  };

  return (
    <div className="w-full bg-white rounded-lg p-1 shadow-inner">
      {renderTemplate()}
    </div>
  );
};

export default ResumePreview;
