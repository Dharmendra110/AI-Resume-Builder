import useCommittedCallback from "../hooks/useCommittedCallback.js";
import { lazy, Suspense, useState, useEffect, useCallback } from "react";

import { Link, useNavigate, useSearchParams } from "react-router";

import { ArrowLeft, ScanSearch, FileText } from "lucide-react";

import Button from "../components/common/Button.jsx";

import Loader from "../components/common/Loader.jsx";

import useATSAnalysis from "../hooks/useATSAnalysis.js";

import ATSAnalysisForm from "../components/ats/ATSAnalysisForm.jsx";

import ATSScoreCard from "../components/ats/ATSScoreCard.jsx";

import ATSCategoryCard from "../components/ats/ATSCategoryCard.jsx";

import ATSKeywordPanel from "../components/ats/ATSKeywordPanel.jsx";

import ATSRecommendations from "../components/ats/ATSRecommendations.jsx";

import ATSHistory from "../components/ats/ATSHistory.jsx";

import RenameResumeModal from "../components/dashboard/RenameResumeModal.jsx";
import useCloudResumeCommands from "../hooks/useCloudResumeCommands.js";
import useRemoteResumes from "../hooks/useRemoteResumes.js";
import ATSScoreComparison from "../components/ats/ATSScoreComparison.jsx";

const ExternalPdfAnalyzer = lazy(
  () => import("../components/ats/ExternalPdfAnalyzer.jsx"),
);

// =====================================
// RESUME SELECTOR
// =====================================

const ResumeSelector = ({ onSelect }) => {
  const library = useRemoteResumes();
  const { resumes, meta, loading, error } = library;
  const page = library.query.page;
  const [renaming, setRenaming] = useState(null);

  return (
    <main className="min-h-dvh bg-slate-50 p-5 sm:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          to="/homepage"
          className="inline-flex items-center gap-2 text-sm text-slate-600"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            ATS Resume Analyzer
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Select a saved resume or analyze a PDF from your device.
          </p>
        </div>

        <Link
          to="/ats?source=pdf"
          className="inline-flex rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Upload PDF for ATS analysis
        </Link>

        {loading && <Loader message="Loading resumes..." />}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && !resumes.length && (
          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
            <p className="text-slate-600">
              Create a resume or upload an external PDF to run ATS analysis.
            </p>

            <Link
              to="/homepage"
              className="mt-3 inline-block font-medium text-indigo-600"
            >
              Create Resume
            </Link>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => (
            <article
              key={resume.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <FileText size={30} className="mb-4 text-indigo-600" />

              <h2 className="truncate font-semibold">{resume.title}</h2>

              <p className="mt-2 text-xs capitalize text-slate-500">
                {resume.resumeType}
                {" · "}
                {resume.template}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => onSelect(resume.id)}>Analyze</Button>
                <Button
                  variant="outline"
                  disabled={library.mutating || library.refreshing}
                  onClick={() => setRenaming(resume)}
                  aria-label={`Rename ${resume.title}`}
                >
                  Rename
                </Button>
              </div>
            </article>
          ))}
        </div>

        {renaming && (
          <RenameResumeModal
            resume={renaming}
            onClose={() => setRenaming(null)}
            onConfirm={async (_, title) => {
              await library.rename(renaming, title);
            }}
          />
        )}

        {meta && (
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              disabled={page <= 1 || loading}
              onClick={() => library.changeFilter("page", page - 1)}
            >
              Previous
            </Button>

            <span className="text-sm text-slate-500">
              Page {page} of {Math.max(1, meta.totalPages)}
            </span>

            <Button
              variant="outline"
              disabled={page >= meta.totalPages || loading}
              onClick={() => library.changeFilter("page", page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </main>
  );
};

// =====================================
// ATS WORKSPACE
// =====================================

const ATSWorkspace = ({ resumeId }) => {
  const navigate = useNavigate();

  const [tailoring, setTailoring] = useState(false);

  const [tailoringError, setTailoringError] = useState("");

  const ats = useATSAnalysis(resumeId);

  const [resume, setResume] = useState(null);
  const [renaming, setRenaming] = useState(false);
  const { getCloudResume, updateCloudResume } = useCloudResumeCommands();

  const [resumeError, setResumeError] = useState("");

  // Job description remains in memory.
  // It is not stored in LocalStorage.

  const [lastRun, setLastRun] = useState(null);

  const [inputChanged, setInputChanged] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    getCloudResume(
      resumeId,

      {
        signal: controller.signal,
      },
    )
      .then((data) => {
        if (active) {
          setResume(data);
        }
      })
      .catch((error) => {
        if (active) {
          setResumeError(error.message);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [resumeId, getCloudResume]);

  async function handleAnalyze(payload) {
    const result = await ats.analyze(payload);

    if (result) {
      setLastRun({
        analysisId: result.id,
        payload: structuredClone(payload),
      });

      setInputChanged(false);

      // Reload latest resume revision after analysis
      try {
        const latest = await getCloudResume(resumeId);

        setResume(latest);
      } catch {
        // Existing analysis remains available.
      }
    }
  }
  async function handleTailor() {
    if (
      tailoring ||
      !lastRun ||
      lastRun.analysisId !== ats.analysis?.id ||
      inputChanged
    ) {
      return;
    }

    setTailoring(true);

    setTailoringError("");

    try {
      const latest = await getCloudResume(resumeId);

      if (latest.revision !== ats.analysis.resumeRevision) {
        setResume(latest);

        throw new Error(
          "The resume changed after this analysis. Run ATS analysis again before tailoring.",
        );
      }

      const query = new URLSearchParams({
        id: resumeId,

        ai: "tailor_resume",
      });

      navigate(
        `/builderpage?${query}`,

        {
          state: {
            atsTailoring: {
              resumeId,

              resumeRevision: latest.revision,

              targetRole: lastRun.payload.targetRole,

              jobDescription: lastRun.payload.jobDescription,
            },
          },
        },
      );
    } catch (error) {
      setTailoringError(error.message || "Unable to open resume tailoring.");
    } finally {
      setTailoring(false);
    }
  }

  const onAnalyze = useCommittedCallback(handleAnalyze);
  const onTailor = useCommittedCallback(handleTailor);
  const onInputChange = useCallback(() => setInputChanged(true), []);
  const onOpenAnalysis = useCommittedCallback(ats.openAnalysis);
  const onRemoveAnalysis = useCommittedCallback(ats.removeAnalysis);

  if (resumeError) {
    return (
      <main className="grid min-h-dvh place-items-center p-5">
        <div className="text-center">
          <h1 className="text-xl font-bold">Unable to open resume</h1>

          <p className="mt-2 text-sm text-slate-500">{resumeError}</p>

          <Link to="/ats" className="mt-4 inline-block text-indigo-600">
            Select another resume
          </Link>
        </div>
      </main>
    );
  }

  if (!resume) {
    return <Loader fullScreen message="Loading resume..." />;
  }

  const analysis = ats.analysis;

  const canTailor =
    !inputChanged &&
    lastRun?.analysisId === analysis?.id &&
    (lastRun?.payload.jobDescription?.trim().length ?? 0) >= 50;

  return (
    <main className="min-h-dvh bg-slate-50">
      {/* Header */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <div className="flex items-center gap-4">
            <Link
              to="/ats"
              aria-label="Select another resume"
              className="rounded-xl border border-slate-200 p-3"
            >
              <ArrowLeft size={19} />
            </Link>

            <div>
              <h1 className="text-xl font-bold text-slate-900">ATS Analyzer</h1>

              <p className="mt-1 text-sm text-slate-500">{resume.title}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={ats.loading || tailoring}
              onClick={() => setRenaming(true)}
            >
              Rename Resume
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                navigate(`/builderpage?id=${encodeURIComponent(resumeId)}`)
              }
            >
              Edit Resume
            </Button>
          </div>
          {renaming && (
            <RenameResumeModal
              resume={resume}
              onClose={() => setRenaming(false)}
              onConfirm={async (_, title) => {
                try {
                  const updated = await updateCloudResume(
                    resume.id,
                    { title },
                    resume.revision,
                  );
                  setResume(updated);
                } catch (error) {
                  if (error.statusCode === 409) {
                    try {
                      setResume(await getCloudResume(resume.id));
                    } catch {
                      /* Reopen from selector. */
                    }
                  }
                  throw error;
                }
              }}
            />
          )}
        </div>
      </header>

      {/* Main responsive dashboard */}

      <div className="mx-auto grid max-w-screen-2xl gap-6 p-4 sm:p-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="min-w-0 space-y-5">
          <ATSAnalysisForm
            onAnalyze={onAnalyze}
            onCancel={ats.cancel}
            loading={ats.loading}
            onInputChange={onInputChange}
          />

          <ATSHistory
            history={ats.history}
            meta={ats.historyMeta}
            page={ats.page}
            onPageChange={ats.setPage}
            onOpen={onOpenAnalysis}
            onRemove={onRemoveAnalysis}
            activeId={analysis?.id}
            loading={ats.historyLoading}
            busy={ats.loading}
            error={ats.historyError}
            onReload={ats.reloadHistory}
          />
        </aside>

        <section className="min-w-0 space-y-5">
          {ats.error && (
            <div
              role="alert"
              className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
            >
              {ats.error}
            </div>
          )}

          {ats.loading && (
            <div role="status">
              <Loader message="Analyzing resume..." />
            </div>
          )}

          {!analysis && !ats.loading && (
            <div className="flex min-h-96 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <div className="grid size-20 place-items-center rounded-2xl bg-indigo-50">
                <ScanSearch size={38} className="text-indigo-600" />
              </div>

              <h2 className="mt-5 text-xl font-bold">
                Ready to analyze your resume?
              </h2>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                Run a general analysis or provide a target job description for
                keyword and skill matching.
              </p>
            </div>
          )}

          {analysis && (
            <>
              <ATSScoreCard
                analysis={analysis}
                currentRevision={resume.revision}
              />

              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {analysis.categories.map((category) => (
                  <ATSCategoryCard key={category.id} category={category} />
                ))}
              </div>

              {analysis.mode === "job_specific" && (
                <ATSKeywordPanel analysis={analysis} />
              )}

              <ATSRecommendations
                analysis={analysis}
                meta={ats.meta}
                onTailor={onTailor}
                canTailor={canTailor && !tailoring}
                tailoring={tailoring}
              />

              {tailoringError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
                >
                  {tailoringError}
                </p>
              )}

              <ATSScoreComparison
                key={analysis.id}
                current={analysis}
                history={ats.history}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
};

// =====================================
// MAIN PAGE
// =====================================

const ATSAnalyzerPage = () => {
  const [params, setParams] = useSearchParams();

  const resumeId = params.get("id");

  if (params.get("source") === "pdf" && !resumeId) {
    return (
      <Suspense
        fallback={<Loader fullScreen message="Loading PDF analyzer..." />}
      >
        <ExternalPdfAnalyzer />
      </Suspense>
    );
  }

  if (!resumeId) {
    return <ResumeSelector onSelect={(id) => setParams({ id })} />;
  }

  return <ATSWorkspace key={resumeId} resumeId={resumeId} />;
};

export default ATSAnalyzerPage;
