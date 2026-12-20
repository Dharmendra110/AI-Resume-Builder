import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import useResumeSync from "../../hooks/useResumeSync.js";
import useResumeExport from "../../hooks/useResumeExport.js";
import useCommittedCallback from "../../hooks/useCommittedCallback.js";
import { useEditorResume, useEditorCommands } from "../../hooks/useEditorState.js";
import useBuilderNavigation from "../../hooks/useBuilderNavigation.js";
import ExportValidationModal from "./export/ExportValidationModal.jsx";
import BuilderLayout from "./layout/BuilderLayout.jsx";
import BuilderHeader from "./layout/BuilderHeader.jsx";
import BuilderWorkspaceSidebar from "./layout/BuilderWorkspaceSidebar.jsx";
import BuilderFormPanel from "./layout/BuilderFormPanel.jsx";
import CustomizationPanel from "./customization/CustomizationPanel.jsx";
import BuilderPreviewPanel from "./preview/BuilderPreviewPanel.jsx";
import EditorNotices from "./layout/EditorNotices.jsx";
import { DEFAULT_CUSTOMIZATION_SECTION } from "../../constants/customizationSections.js";
import { normalizeTemplateId } from "../../constants/templates.js";
import Loader from "../common/Loader.jsx";
import RenderProfile from "../performance/RenderProfile.jsx";

const AIWorkspace = lazy(() => import("../ai/AIWorkspace.jsx"));

const ResumeEditor = ({ initialRemoteResume }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const resume = useEditorResume();
  const { setResumeTitle, setTemplate } = useEditorCommands();

  const incomingTailoring = location.state?.atsTailoring;

  const validTailoring =
    incomingTailoring?.resumeId === resume.id &&
    incomingTailoring?.resumeRevision === initialRemoteResume.revision &&
    typeof incomingTailoring?.jobDescription === "string";

  const [aiWorkspaceOpen, setAIWorkspaceOpen] = useState(() =>
    Boolean(validTailoring),
  );

  const initialAITask = validTailoring ? "tailor_resume" : "generate_summary";

  const initialAIOptions = useMemo(() => validTailoring
    ? {
        targetRole: incomingTailoring.targetRole ?? "",

        jobDescription: incomingTailoring.jobDescription,
      }
    : {}, [validTailoring, incomingTailoring]);

  const navigation = useBuilderNavigation();
  const { setMobileTab } = navigation;

  const sync = useResumeSync({
    resume,
    initialRemoteResume,
  });

  const saveStatus = useMemo(() => ({
    status: sync.status, lastSavedAt: sync.lastSavedAt, error: sync.error,
  }), [sync.status, sync.lastSavedAt, sync.error]);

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

  const handleBrowseTemplates = useCommittedCallback(async () => {
    const saved = await sync.saveNow();

    if (!saved) return;

    const params = new URLSearchParams({
      resumeId: resume.id,
      type: resume.resumeType,
    });

    navigate(`/templates?${params}`);
  });

  const handleBack = useCommittedCallback(async () => {
    const saved = await sync.saveNow();

    if (!saved) {
      const leave = window.confirm(
        "Some changes are not saved. Leave the editor and discard those changes?",
      );

      if (!leave) return;
    }

    navigate("/homepage");
  });

  // Open preview from last section

  const handleOpenPreview = useCommittedCallback(() => {
    setMobileTab("preview");

    setExpanded(true);
  });

  // Template Selection

  const handleTemplateChange = useCommittedCallback((id) => {
    setTemplate(normalizeTemplateId(id));
  });

  // Workspace handlers
  const handleWorkspaceChange = useCommittedCallback((mode) => {
    if (!["content", "design"].includes(mode)) {
      return;
    }

    setWorkspace(mode);

    setMobileTab("editor");
  });

  const handleToggleWorkspace = useCommittedCallback(() => {
    handleWorkspaceChange(isDesignMode ? "content" : "design");
  });

  const handleCustomizationSelect = useCommittedCallback((id) => {
    setActiveCustomizationSection(id);

    setMobileTab("editor");
  });

  const handleBackToContent = useCommittedCallback(() => {
    handleWorkspaceChange("content");
  });

  const handleATSAnalysis = useCommittedCallback(async () => {
    const saved = await sync.saveNow();

    if (!saved) {
      window.alert(
        "Save your resume successfully before running ATS analysis.",
      );

      return;
    }

    navigate(`/ats?id=${encodeURIComponent(resume.id)}`);
  });

  const handleCloseAI = useCommittedCallback(() => {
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
  });
  const openAI = useCallback(() => setAIWorkspaceOpen(true), []);
  const requestExport = useCommittedCallback(exportControls.requestExport);
  const confirmExport = useCommittedCallback(exportControls.confirmExport);
  const closeReview = useCommittedCallback(exportControls.closeReview);
  const clearExportError = useCommittedCallback(exportControls.clearError);
  const backupResume = useCommittedCallback(() => {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "unsaved-resume-backup.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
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
            onOpenAI={openAI}
            onOpenATS={handleATSAnalysis}
            onExport={requestExport}
            isExporting={exportControls.isPrinting}
            exportDisabled={!exportControls.ready}
          />
        }
        sidebar={
          <BuilderWorkspaceSidebar workspace={workspace}
            onWorkspaceChange={handleWorkspaceChange}
            activeCustomizationSection={activeCustomizationSection}
            onCustomizationSelect={handleCustomizationSelect}
            sections={navigation.sections} activeSection={navigation.activeSection}
            onSelect={navigation.selectSection} />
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
              navigation={navigation.formNavigation}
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
        onClose={closeReview}
        onConfirm={confirmExport}
      />

      {/* Lazy Loaded AI Assistant Workspace */}

      {aiWorkspaceOpen && (
        <Suspense fallback={<Loader message="Loading AI tools..." />}>
          <RenderProfile name="ai-workspace"><AIWorkspace
            open={aiWorkspaceOpen}
            onClose={handleCloseAI}
            initialTask={initialAITask}
            initialOptions={initialAIOptions}
          /></RenderProfile>
        </Suspense>
      )}

      <EditorNotices exportError={exportControls.error} clearExportError={clearExportError}
        saveError={sync.error} saveStatus={sync.status} retrySave={sync.retry} backupResume={backupResume} />
    </>
  );
};

export default ResumeEditor;
