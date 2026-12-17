
import {
  useMemo,
  useState,
} from "react";

import {
  TEMPLATES,
} from "../constants/templates.js";

import {
  filterTemplates,
  getTemplatePatch,
} from "../utils/templateUtils.js";

import {
  getResumeAPI,
  updateResumeAPI,
} from "../services/resumeService.js";

const useTemplateGallery = () => {
  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("all");

  const [previewTemplate, setPreviewTemplate] =
    useState(null);

  // Cloud resume states
  const [remoteResume, setRemoteResume] =
    useState(null);

  const [loading, setLoading] = useState(false);

  const [applying, setApplying] = useState(false);

  const [error, setError] = useState("");

  // ==========================================
  // Template filtering
  // ==========================================

  const filteredTemplates = useMemo(
    () =>
      filterTemplates(TEMPLATES, {
        search,
        category,
      }),
    [search, category],
  );

  // ==========================================
  // Template preview
  // ==========================================

  const openPreview = (template) => {
    setPreviewTemplate(template);
  };

  const closePreview = () => {
    setPreviewTemplate(null);
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
  };

  // ==========================================
  // Load existing cloud resume
  // ==========================================

  const loadRemoteResume = async (resumeId) => {
    if (!resumeId) return null;

    setLoading(true);
    setError("");
    setRemoteResume(null);

    try {
      const resume = await getResumeAPI(resumeId);

      setRemoteResume(resume);

      return resume;
    } catch (err) {
      setError(
        err.message || "Unable to load resume.",
      );

      return null;
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // Apply template to cloud resume
  // ==========================================

  const handleApplyTemplate = async (
    resume,
    templateId,
    useDefaultColor = false,
  ) => {
    if (!resume?.id) {
      setError("Resume not found.");

      return null;
    }

    setApplying(true);
    setError("");

    try {
      const patch = getTemplatePatch(
        resume,
        templateId,
        {
          useDefaultColor,
        },
      );

      const updated = await updateResumeAPI(
        resume.id,
        patch,
        resume.revision,
      );

      setRemoteResume(updated);

      return updated;
    } catch (err) {
      const status =
        err.status ??
        err.statusCode ??
        err.response?.status;

      // Optimistic concurrency conflict
      if (status === 409) {
        try {
          const latestResume =
            await getResumeAPI(resume.id);

          setRemoteResume(latestResume);

          setError(
            "This resume was updated in another session. Latest version loaded. Please apply the template again.",
          );
        } catch {
          setRemoteResume(null);

          setError(
            "Resume version conflict. Unable to reload the latest version. Please refresh the page.",
          );
        }

        return null;
      }

      setError(
        err.message || "Unable to apply template.",
      );

      return null;
    } finally {
      setApplying(false);
    }
  };

  const clearError = () => {
    setError("");
  };

  // ==========================================
  // Public hook API
  // ==========================================

  return {
    // Templates
    templates: filteredTemplates,

    totalTemplates: TEMPLATES.length,

    // Filters
    search,
    setSearch,

    category,
    setCategory,

    resetFilters,

    // Preview
    previewTemplate,
    openPreview,
    closePreview,

    // Cloud resume
    remoteResume,
    loadRemoteResume,
    handleApplyTemplate,

    // Operation states
    loading,
    applying,
    error,
    clearError,
  };
};

export default useTemplateGallery;
