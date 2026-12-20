import { useEffect, useState } from "react";

import { Link, useNavigate, useSearchParams } from "react-router";

import { ArrowLeft, AlertCircle, LayoutTemplate } from "lucide-react";

import DashboardLayout from "../components/layout/DashboardLayout.jsx";

import TemplateGallery from "../components/templates/gallery/TemplateGallery.jsx";

import Button from "../components/common/Button.jsx";
import Loader from "../components/common/Loader.jsx";

import { createSampleResume } from "../utils/sampleResume.js";

import useCloudResumeCommands from "../hooks/useCloudResumeCommands.js";
import useAuth from "../hooks/useAuth.js";

import {
  applyTemplateToResume,
  getBuilderUrl,
  setPendingTemplate,
} from "../services/templateSelection.js";

import { hasResumeContent } from "../utils/resumeUtils.js";

// ===================================
// GALLERY CONTENT
// ===================================

const TemplatesWorkspace = ({ resumeId, initialResumeType }) => {
  const navigate = useNavigate();
  const { getCloudResume, updateCloudResume } = useCloudResumeCommands();

  const { user } = useAuth();

  const [applying, setApplying] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);

  const [sampleResume] = useState(() => createSampleResume(initialResumeType));

  const [state, setState] = useState({
    loading: Boolean(resumeId),
    resume: null,
    error: "",
  });

  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!resumeId || !user?.id) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    getCloudResume(resumeId, {
      expectedAccountId: user.id,
      signal: controller.signal,
    })
      .then((saved) => {
        if (!active) return;

        setState({
          loading: false,
          resume: saved,
          error: "",
        });
      })
      .catch((error) => {
        if (!active || controller.signal.aborted) {
          return;
        }

        setState({
          loading: false,
          resume: null,
          error: error.message,
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [resumeId, user?.id, reloadKey, getCloudResume]);

  const existingResume = state.resume;

  const selectionMode = resumeId ? "apply" : "create";

  const previewResume = existingResume ?? sampleResume;

  const showEmptyResumeNotice =
    existingResume && !hasResumeContent(existingResume);

  const handleSelect = async (template, options = {}) => {
    if (applying) return false;

    setApplying(true);
    setActionError("");

    try {
      if (resumeId) {
        if (!existingResume) {
          throw new Error("Saved resume is unavailable.");
        }

        const updated = await applyTemplateToResume(
          existingResume,

          template.id,

          options,

          {
            expectedAccountId: user.id,
          },

          updateCloudResume,
        );

        navigate(getBuilderUrl(updated));

        return true;
      }

      // New resume mode.
      // No database update required yet.

      setPendingTemplate(template.id);

      navigate("/homepage#create-resume");

      return true;
    } catch (error) {
      setActionError(
        error.code === "VERSION_CONFLICT"
          ? "This resume changed elsewhere. Reload the latest version before applying a template."
          : error.message || "Unable to apply template.",
      );

      return false;
    } finally {
      setApplying(false);
    }
  };

  if (state.loading) {
    return <Loader text="Loading templates..." />;
  }

  if (state.error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
        <AlertCircle size={32} className="mx-auto text-red-500" />

        <h1 className="mt-4 text-xl font-bold">
          Unable to open template gallery
        </h1>

        <p role="alert" className="mt-2 text-sm text-slate-500">
          {state.error}
        </p>

        <Button className="mt-5" onClick={() => navigate("/homepage")}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <>
      <Link
        to={existingResume ? getBuilderUrl(existingResume) : "/homepage"}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft size={17} />

        {existingResume ? "Back to Resume Builder" : "Back to Dashboard"}
      </Link>

      {/* Gallery Header */}

      <section className="space-y-3">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
          <LayoutTemplate size={18} />
          Professional Resume Designs
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Find your perfect resume template
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">
          Explore six professional resume layouts. Choose a design that
          complements your skills and career experience.
        </p>
      </section>

      {existingResume && (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
          <p className="text-sm font-medium text-indigo-800">
            Changing template for: {existingResume.title}
          </p>

          <p className="mt-1 text-xs text-indigo-700">
            Your existing resume information will remain unchanged.
          </p>
        </div>
      )}

      {!existingResume && (
        <p className="text-xs text-slate-500">
          All previews use fictional sample data.
        </p>
      )}

      {showEmptyResumeNotice && (
        <p className="text-xs text-slate-500">
          This resume is currently empty. Add your content to see a complete
          template preview.
        </p>
      )}
      {actionError && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
        >
          <p>{actionError}</p>

          {resumeId && (
            <Button
              size="sm"
              variant="outline"
              disabled={applying}
              onClick={() => {
                setState({
                  loading: true,
                  resume: null,
                  error: "",
                });

                setActionError("");

                setReloadKey((value) => value + 1);
              }}
            >
              Reload Latest Resume
            </Button>
          )}
        </div>
      )}

      {/* Gallery */}

      <TemplateGallery
        resume={previewResume}
        selectionMode={selectionMode}
        selectedTemplate={existingResume?.template}
        disabled={applying}
        onSelect={handleSelect}
      />
    </>
  );
};

// ===================================
// MAIN PAGE
// ===================================

const TemplatesPage = () => {
  const [searchParams] = useSearchParams();

  const resumeId = searchParams.get("resumeId");

  const resumeType =
    searchParams.get("type") === "experienced" ? "experienced" : "fresher";

  return (
    <DashboardLayout>
      <TemplatesWorkspace
        key={`${resumeId ?? "new"}:${resumeType}`}
        resumeId={resumeId}
        initialResumeType={resumeType}
      />
    </DashboardLayout>
  );
};

export default TemplatesPage;
