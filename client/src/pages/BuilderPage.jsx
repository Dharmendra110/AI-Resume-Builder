import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router";
import ResumeProvider from "../context/ResumeContext.jsx";
import useCloudResumeCommands from "../hooks/useCloudResumeCommands.js";
import useAuth from "../hooks/useAuth.js";
import Loader from "../components/common/Loader.jsx";
import ResumeEditor from "../components/builder/ResumeEditor.jsx";

// ================================
// Builder Page
// ================================

const BuilderPage = () => {
  const [params] = useSearchParams();

  const { user } = useAuth();
  const { getCloudResume } = useCloudResumeCommands();

  const resumeId = params.get("id");

  const [result, setResult] = useState(null);

  const [error, setError] = useState(null);

  useEffect(() => {
    if (!resumeId || !user?.id) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    async function load() {
      setError(null);

      try {
        const data = await getCloudResume(resumeId, {
          expectedAccountId: user.id,
          signal: controller.signal,
        });

        if (active) {
          setResult({
            owner: user.id,
            id: resumeId,
            resume: data,
          });
        }
      } catch (err) {
        if (active && err.name !== "AbortError") {
          setError({
            id: resumeId,
            owner: user.id,
            message: err.message,
          });
        }
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [resumeId, user?.id, getCloudResume]);

  if (!resumeId || (error?.id === resumeId && error?.owner === user?.id)) {
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <div className="space-y-4 text-center">
          <h1 className="text-xl font-bold">Unable to open resume</h1>

          <p className="text-sm text-slate-500">
            {error?.message || "No resume ID was provided."}
          </p>

          <Link
            to="/homepage"
            className="text-sm font-semibold text-indigo-600"
          >
            Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  if (result?.id !== resumeId || result?.owner !== user?.id) {
    return <Loader fullScreen message="Loading your resume..." />;
  }

  return (
    <ResumeProvider
      key={`${user.id}:${resumeId}`}
      initialResume={result.resume}
      persistence="cloud"
    >
      <ResumeEditor initialRemoteResume={result.resume} />
    </ResumeProvider>
  );
};

export default BuilderPage;
