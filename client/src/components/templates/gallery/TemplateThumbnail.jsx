import { lazy, memo, Suspense } from "react";
import useNearViewport from "../../../hooks/useNearViewport.js";
import FeatureLoadBoundary from "../../common/FeatureLoadBoundary.jsx";

const ScaledResumePreview = lazy(() => import("./ScaledResumePreview.jsx"));

function Placeholder() {
  return (
    <div
      aria-hidden="true"
      className="h-full w-full space-y-3 bg-white p-5 shadow-sm"
    >
      <div className="mx-auto h-2 w-2/3 rounded bg-slate-200" />
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="h-1.5 rounded bg-slate-100" />
      ))}
    </div>
  );
}

const TemplateThumbnail = ({ resume, templateId }) => {
  const { ref, visible } = useNearViewport();

  return (
    <div className="flex min-w-0 items-center justify-center overflow-hidden bg-slate-100 p-4 sm:p-5">
      {/* Reserve the physical A4 aspect ratio before the renderer loads. */}
      <div
        ref={ref}
        data-template-thumbnail={templateId}
        className="relative mx-auto w-full max-w-64 overflow-hidden"
        style={{ aspectRatio: "210 / 297" }}
      >
        <div className="absolute inset-0">
          {visible ? (
            <FeatureLoadBoundary
              fallback={
                <div
                  role="status"
                  className="grid h-full place-items-center bg-white p-3 text-center text-xs text-slate-500"
                >
                  Preview unavailable. You can still select this template.
                </div>
              }
            >
              <Suspense fallback={<Placeholder />}>
                <ScaledResumePreview
                  resume={resume}
                  templateId={templateId}
                  firstPageOnly
                  interactive={false}
                />
              </Suspense>
            </FeatureLoadBoundary>
          ) : (
            <Placeholder />
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(TemplateThumbnail);
