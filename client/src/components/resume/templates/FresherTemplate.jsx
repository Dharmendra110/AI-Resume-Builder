import ResumeSections from "../ResumeSections.jsx";

const FresherTemplate = ({ resume }) => {
  return (
    <div className="resume-template-content">
      <ResumeSections
        resume={resume}
        showLinkAddresses
      />
    </div>
  );
};

export default FresherTemplate;