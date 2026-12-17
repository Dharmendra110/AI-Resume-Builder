import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation, useSearchParams, Link } from "react-router";

// Context
import ResumeProvider from "../context/ResumeContext.jsx";
import TemplateProvider from "../context/TemplateContext.jsx";

import { getResumeAPI } from "../services/resumeService.js";
import useResumeSync from "../hooks/useResumeSync.js";

// Hooks
import useAuth from "../hooks/useAuth.js";
import useResumeExport from "../hooks/useResumeExport.js";

import ExportValidationModal from "../components/builder/export/ExportValidationModal.jsx";

import useResume from "../hooks/useResume.js";

import useBuilderNavigation from "../hooks/useBuilderNavigation.js";

// Layout Components

import BuilderLayout from "../components/builder/layout/BuilderLayout.jsx";

import BuilderHeader from "../components/builder/layout/BuilderHeader.jsx";

import BuilderSidebar from "../components/builder/layout/BuilderSidebar.jsx";

import BuilderFormPanel from "../components/builder/layout/BuilderFormPanel.jsx";

import BuilderWorkspaceTabs from "../components/builder/layout/BuilderWorkspaceTabs.jsx";

// Customization components
import CustomizationSidebar from "../components/builder/customization/CustomizationSidebar.jsx";

import CustomizationPanel from "../components/builder/customization/CustomizationPanel.jsx";

// Constants
import { DEFAULT_CUSTOMIZATION_SECTION } from "../constants/customizationSections.js";

// Preview

import BuilderPreviewPanel from "../components/builder/preview/BuilderPreviewPanel.jsx";

// Common Components

import Loader from "../components/common/Loader.jsx";

import { normalizeTemplateId } from "../constants/templates.js";

const AIWorkspace = lazy(() => import("../components/ai/AIWorkspace.jsx"));
// ================================
// Resume Editor
// ================================

const ResumeEditor = ({ initialRemoteResume }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const { resume, setResumeTitle, setTemplate } = useResume();

  const incomingTailoring = location.state?.atsTailoring;

  const validTailoring =
    incomingTailoring?.resumeId === resume.id &&
    incomingTailoring?.resumeRevision === initialRemoteResume.revision &&
    typeof incomingTailoring?.jobDescription === "string";

  const [aiWorkspaceOpen, setAIWorkspaceOpen] = useState(() =>
    Boolean(validTailoring),
  );

  const initialAITask = validTailoring ? "tailor_resume" : "generate_summary";

  const initialAIOptions = validTailoring
    ? {
        targetRole: incomingTailoring.targetRole ?? "",

        jobDescription: incomingTailoring.jobDescription,
      }
    : {};

  const navigation = useBuilderNavigation(resume);

  const sync = useResumeSync({
    resume,
    initialRemoteResume,
  });

  const saveStatus = {
    status: sync.status,
    lastSavedAt: sync.lastSavedAt,
    error: sync.error,
  };

  const [expanded, setExpanded] = useState(false);

  const contentRef = useRef(null);

  const [workspace, setWorkspace] = useState("content");

  const [activeCustomizationSection, setActiveCustomizationSection] = useState(
    DEFAULT_CUSTOMIZATION_SECTION,
  );

  const [pagination, setPagination] = useState({
    resume: null,

    status: "preparing",

    pageCount: 0,

    error: "",
  });

  const exportControls = useResumeExport({
    resume,

    contentRef,

    pagination,
  });

  // Derived value
  const isDesignMode = workspace === "design";

  const handleBrowseTemplates = async () => {
    const saved = await sync.saveNow();

    if (!saved) return;

    const params = new URLSearchParams({
      resumeId: resume.id,
      type: resume.resumeType,
    });

    navigate(`/templates?${params}`);
  };

  const handleBack = async () => {
    const saved = await sync.saveNow();

    if (!saved) {
      const leave = window.confirm(
        "Some changes are not saved. Leave the editor and discard those changes?",
      );

      if (!leave) return;
    }

    navigate("/homepage");
  };

  // Open preview from last section

  const handleOpenPreview = () => {
    navigation.setMobileTab("preview");

    setExpanded(true);
  };

  // Template Selection

  const handleTemplateChange = (id) => {
    setTemplate(normalizeTemplateId(id));
  };

  // Workspace handlers
  const handleWorkspaceChange = (mode) => {
    if (!["content", "design"].includes(mode)) {
      return;
    }

    setWorkspace(mode);

    navigation.setMobileTab("editor");
  };

  const handleToggleWorkspace = () => {
    handleWorkspaceChange(isDesignMode ? "content" : "design");
  };

  const handleCustomizationSelect = (id) => {
    setActiveCustomizationSection(id);

    navigation.setMobileTab("editor");
  };

  const handleBackToContent = () => {
    handleWorkspaceChange("content");
  };

  const handleATSAnalysis = async () => {
    const saved = await sync.saveNow();

    if (!saved) {
      window.alert(
        "Save your resume successfully before running ATS analysis.",
      );

      return;
    }

    navigate(`/ats?id=${encodeURIComponent(resume.id)}`);
  };

  const handleCloseAI = () => {
    setAIWorkspaceOpen(false);

    if (validTailoring) {
      const query = new URLSearchParams({
        id: resume.id,
      });

      navigate(`/builderpage?${query}`, {
        replace: true,
        state: null,
      });
    }
  };
  return (
    <>
      <BuilderLayout
        mobileTab={navigation.mobileTab}
        onMobileTabChange={navigation.setMobileTab}
        expanded={expanded}
        onExpandedChange={setExpanded}
        header={
          <BuilderHeader
            title={resume.title}
            onTitleChange={setResumeTitle}
            template={normalizeTemplateId(resume.template)}
            onTemplateChange={handleTemplateChange}
            saveStatus={saveStatus}
            onBack={handleBack}
            onBrowseTemplates={handleBrowseTemplates}
            workspace={workspace}
            onToggleWorkspace={handleToggleWorkspace}
            onOpenAI={() => setAIWorkspaceOpen(true)}
            onOpenATS={handleATSAnalysis}
            onExport={exportControls.requestExport}
            isExporting={exportControls.isPrinting}
            exportDisabled={!exportControls.ready}
          />
        }
        sidebar={
          <div className="flex h-full min-h-0 flex-col">
            <BuilderWorkspaceTabs
              value={workspace}
              onChange={handleWorkspaceChange}
            />

            <div className="min-h-0 flex-1">
              {isDesignMode ? (
                <CustomizationSidebar
                  activeSection={activeCustomizationSection}
                  onSelect={handleCustomizationSelect}
                />
              ) : (
                <BuilderSidebar
                  resume={resume}
                  sections={navigation.sections}
                  activeSection={navigation.activeSection}
                  onSelect={navigation.selectSection}
                />
              )}
            </div>
          </div>
        }
        editor={
          isDesignMode ? (
            <CustomizationPanel
              activeSection={activeCustomizationSection}
              onBrowseTemplates={handleBrowseTemplates}
              onBackToContent={handleBackToContent}
              onPreview={handleOpenPreview}
            />
          ) : (
            <BuilderFormPanel
              navigation={navigation}
              onPreview={handleOpenPreview}
            />
          )
        }
        renderPreview={({ expanded, onToggleExpanded }) => (
          <BuilderPreviewPanel
            contentRef={contentRef}
            pagination={pagination}
            onPaginationChange={setPagination}
            expanded={expanded}
            onToggleExpanded={onToggleExpanded}
          />
        )}
      />

      <ExportValidationModal
        open={Boolean(exportControls.review)}
        report={exportControls.review?.report}
        pageCount={exportControls.review?.pageCount ?? 0}
        onClose={exportControls.closeReview}
        onConfirm={exportControls.confirmExport}
      />

      {/* Lazy Loaded AI Assistant Workspace */}

      {aiWorkspaceOpen && (
        <Suspense fallback={<Loader message="Loading AI tools..." />}>
          <AIWorkspace
            open={aiWorkspaceOpen}
            onClose={handleCloseAI}
            initialTask={initialAITask}
            initialOptions={initialAIOptions}
          />
        </Suspense>
      )}

      {exportControls.error && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-red-200 bg-white p-4 shadow-lg"
        >
          <p className="text-sm font-semibold text-red-700">Export Error</p>

          <p className="mt-2 text-xs text-slate-600">{exportControls.error}</p>

          <button
            type="button"
            onClick={exportControls.clearError}
            className="mt-3 text-xs font-semibold text-indigo-600"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Cloud Autosave Error & Conflict Handling */}

      {sync.error && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-4 shadow-xl"
        >
          <h3 className="font-semibold text-red-700">
            {sync.status === "conflict"
              ? "Resume version conflict"
              : "Unable to save resume"}
          </h3>

          <p className="mt-2 text-sm text-slate-600">{sync.error}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {/* Download unsaved resume backup */}

            <button
              type="button"
              onClick={() => {
                const data = JSON.stringify(resume, null, 2);

                const blob = new Blob([data], {
                  type: "application/json",
                });

                const url = URL.createObjectURL(blob);

                const anchor = document.createElement("a");

                anchor.href = url;

                anchor.download = "unsaved-resume-backup.json";

                anchor.click();

                setTimeout(() => {
                  URL.revokeObjectURL(url);
                }, 1000);
              }}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium"
            >
              Save Local Backup
            </button>

            {/* Conflict resolution */}

            {sync.status === "conflict" ? (
              <button
                type="button"
                onClick={() => {
                  const confirmed = window.confirm(
                    "Reloading will discard unsaved editor changes. Continue?",
                  );

                  if (confirmed) {
                    window.location.reload();
                  }
                }}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white"
              >
                Reload Server Version
              </button>
            ) : (
              <button
                type="button"
                onClick={sync.retry}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white"
              >
                Retry Save
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

// ================================
// Builder Page
// ================================

const BuilderPage = () => {
  const [params] = useSearchParams();

  const { user } = useAuth();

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
        const data = await getResumeAPI(resumeId, {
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
  }, [resumeId, user?.id]);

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
      <TemplateProvider>
        <ResumeEditor initialRemoteResume={result.resume} />
      </TemplateProvider>
    </ResumeProvider>
  );
};

export default BuilderPage;
