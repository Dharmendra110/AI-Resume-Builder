import ResumeSections from "../ResumeSections.jsx";

const ModernTemplate = ({ resume }) => {
  return (
    <div className="resume-template-content">
      <ResumeSections
        resume={resume}
        showLinkAddresses
      />
    </div>
  );
};

export default ModernTemplate;