import ScaledResumePreview
  from "./ScaledResumePreview.jsx";

const TemplateThumbnail = ({
  resume,
  templateId,
}) => {
  return (
    <div className="flex min-w-0 items-center justify-center overflow-hidden bg-slate-100 p-4 sm:p-5">

      <ScaledResumePreview
        resume={resume}
        templateId={templateId}
        firstPageOnly
        interactive={false}
        className="mx-auto w-full max-w-64"
      />

    </div>
  );
};

export default TemplateThumbnail;