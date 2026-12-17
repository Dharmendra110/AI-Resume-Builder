const ResumeSection = ({
  id,
  title,
  children,
}) => {
  return (
    <section
      className="resume-section"
      data-resume-section={id}
    >
      <h2 className="resume-section-title">
        {title}
      </h2>

      <div className="resume-section-content">
        {children}
      </div>
    </section>
  );
};

export default ResumeSection;