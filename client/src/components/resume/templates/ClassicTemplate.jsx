import ResumeSections from "../ResumeSections.jsx";

const ClassicTemplate = ({ resume }) => {
  return (
    <div className="resume-template-content">
      <ResumeSections
        resume={resume}
        showLinkAddresses
      />
    </div>
  );
};

export default ClassicTemplate;