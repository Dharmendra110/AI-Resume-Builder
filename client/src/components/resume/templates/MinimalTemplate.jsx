import ResumeSections from "../ResumeSections.jsx";

const MinimalTemplate = ({ resume }) => {
  return (
    <div className="resume-template-content">
      <ResumeSections
        resume={resume}
        showLinkAddresses
      />
    </div>
  );
};

export default MinimalTemplate;