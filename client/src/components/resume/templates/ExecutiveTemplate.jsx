import ResumeSections from "../ResumeSections.jsx";

const ExecutiveTemplate = ({ resume }) => {
  return (
    <div className="resume-template-content">
      <ResumeSections
        resume={resume}
        showLinkAddresses
      />
    </div>
  );
};

export default ExecutiveTemplate;