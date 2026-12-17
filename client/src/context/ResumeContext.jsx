import { useState, useCallback, useMemo } from "react";

import { ResumeContext, defaultResumeData } from "./resumeContextValue.js";

import { applyApprovedSuggestions } from "../utils/ai/applySuggestions.js";

import {
  sanitizeCustomization,
  sanitizeSectionOrder,
  sanitizeHiddenSections,
  moveResumeSection,
  getTemplateCustomization,
  getCustomizationPreset,
} from "../utils/customizationUtils.js";

import {
  createDefaultResume,
  createEducation,
  createExperience,
  createProject,
  createCertification,
  createLanguage,
  createAchievement,
} from "../constants/defaultResume.js";

import {
  RESUME_TYPES,
  getDefaultSectionOrder,
} from "../constants/resumeSections.js";

import { normalizeTemplateId } from "../constants/templates.js";

import { loadResumeDraft } from "../utils/recentResume.js";

import { normalizeResume } from "../utils/normalizeResume.js";

import { toLegacyResume, fromLegacyResume } from "../utils/legacyResume.js";

import {
  updateItemById,
  removeItemById,
  moveArrayItem,
  normalizeStringArray,
} from "../utils/resumeUtils.js";

import { FORM_LIMITS } from "../constants/formOptions.js";

import { createSampleResume } from "../utils/sampleResume.js";

import useAutoSave from "../hooks/useAutoSave.js";

// Dynamic section factories
const SECTION_FACTORIES = {
  education: createEducation,

  experience: createExperience,

  projects: createProject,

  certifications: createCertification,

  languages: createLanguage,

  achievements: createAchievement,
};

// Supported skills categories
const SKILL_TYPES = ["technical", "soft", "tools"];

const ResumeProvider = ({
  children,
  initialResume = null,
  persistence = "local",
}) => {
  const isCloud = persistence === "cloud";

  // Initialize resume according to persistence mode
  const [initialDraft] = useState(() => {
    if (isCloud) {
      return {
        resume: initialResume
          ? normalizeResume(initialResume)
          : createDefaultResume(),

        updatedAt: initialResume?.updatedAt ?? null,
      };
    }

    return loadResumeDraft();
  });

  // Main canonical resume state
  const [resume, setResume] = useState(initialDraft.resume);

  // Autosave
  const { saveStatus, lastSavedAt, saveNow } = useAutoSave(
    resume,
    initialDraft.updatedAt,
    700,
    !isCloud,
  );

  // ==========================================
  // Legacy compatibility
  // ==========================================

  const resumeData = useMemo(() => toLegacyResume(resume), [resume]);

  const setResumeData = useCallback(
    (update) => {
      setResume((prev) => {
        // Support old dashboard reset
        if (update === defaultResumeData) {
          const next = createDefaultResume(prev.resumeType);

          if (!isCloud) {
            return next;
          }

          return {
            ...next,
            id: prev.id,
            title: prev.title,
            isFavorite: prev.isFavorite ?? false,
          };
        }
        const previousLegacy = toLegacyResume(prev);

        const nextLegacy =
          typeof update === "function" ? update(previousLegacy) : update;

        return fromLegacyResume(nextLegacy, prev);
      });
    },
    [isCloud],
  );

  // ==========================================
  // Resume metadata
  // ==========================================

  const setResumeTitle = useCallback((title) => {
    setResume((prev) => ({
      ...prev,
      title,
    }));
  }, []);

  const setResumeType = useCallback((type) => {
    if (!Object.values(RESUME_TYPES).includes(type)) {
      return;
    }

    setResume((prev) => {
      if (prev.resumeType === type) {
        return prev;
      }

      return {
        ...prev,

        resumeType: type,

        sectionOrder: getDefaultSectionOrder(type),
      };
    });
  }, []);

  // ==========================================
  // Personal information
  // ==========================================

  const updatePersonalInfo = useCallback((field, value) => {
    setResume((prev) => ({
      ...prev,

      personalInfo: {
        ...prev.personalInfo,

        [field]: value,
      },
    }));
  }, []);

  // ==========================================
  // Summary
  // ==========================================

  const updateSummary = useCallback((summary) => {
    setResume((prev) => ({
      ...prev,

      summary,
    }));
  }, []);

  // ==========================================
  // Dynamic resume sections
  // ==========================================

  const addSectionItem = useCallback((section, values = {}) => {
    const factory = SECTION_FACTORIES[section];

    if (!Object.hasOwn(SECTION_FACTORIES, section)) {
      return;
    }

    const item = factory();

    const newItem = {
      ...item,
      ...values,
      id: item.id,
    };

    setResume((prev) => ({
      ...prev,

      [section]: [...prev[section], newItem],
    }));

    return newItem.id;
  }, []);

  const updateSectionItem = useCallback((section, id, updates) => {
    if (!Object.hasOwn(SECTION_FACTORIES, section)) {
      return;
    }

    setResume((prev) => ({
      ...prev,

      [section]: updateItemById(prev[section], id, updates),
    }));
  }, []);

  const deleteSectionItem = useCallback((section, id) => {
    if (!Object.hasOwn(SECTION_FACTORIES, section)) {
      return;
    }

    setResume((prev) => ({
      ...prev,

      [section]: removeItemById(prev[section], id),
    }));
  }, []);

  // Reorder records inside a section
  const reorderSectionItems = useCallback((section, fromIndex, toIndex) => {
    if (!Object.hasOwn(SECTION_FACTORIES, section)) {
      return;
    }

    setResume((prev) => ({
      ...prev,

      [section]: moveArrayItem(prev[section], fromIndex, toIndex),
    }));
  }, []);

  // ==========================================
  // Skills
  // ==========================================

  const addSkill = useCallback((type, skill) => {
    if (!SKILL_TYPES.includes(type)) {
      return;
    }

    if (typeof skill !== "string") {
      return;
    }

    const value = skill.trim();

    if (!value) return;

    setResume((prev) => ({
      ...prev,

      skills: {
        ...prev.skills,

        [type]: normalizeStringArray([...prev.skills[type], value]),
      },
    }));
  }, []);

  const removeSkill = useCallback((type, skill) => {
    if (!SKILL_TYPES.includes(type)) {
      return;
    }

    setResume((prev) => ({
      ...prev,

      skills: {
        ...prev.skills,

        [type]: prev.skills[type].filter((item) => item !== skill),
      },
    }));
  }, []);

  const updateSkills = useCallback((category, values) => {
    if (!["technical", "soft", "tools"].includes(category)) {
      return;
    }

    const normalized = normalizeStringArray(values)
      .filter((skill) => skill.length <= FORM_LIMITS.skillLength)
      .slice(0, FORM_LIMITS.skillsPerCategory);

    setResume((previous) => ({
      ...previous,

      skills: {
        ...previous.skills,

        [category]: normalized,
      },
    }));
  }, []);

  // ==========================================
  // Template
  // ==========================================

  const setTemplate = useCallback(
    (id, { useRecommendedSettings = false } = {}) => {
      const templateId = normalizeTemplateId(id);

      setResume((previous) => ({
        ...previous,

        template: templateId,

        customization: useRecommendedSettings
          ? getTemplateCustomization(templateId)
          : previous.customization,
      }));
    },
    [],
  );

  // ==========================================
  // Customization
  // ==========================================

  const updateCustomization = useCallback((updates) => {
    setResume((previous) => {
      const customization = sanitizeCustomization({
        ...previous.customization,
        ...updates,
      });

      return {
        ...previous,
        customization,
      };
    });
  }, []);

  const applyCustomizationPreset = useCallback((presetId) => {
    const preset = getCustomizationPreset(presetId);

    if (!preset) return;

    setResume((previous) => ({
      ...previous,

      customization: sanitizeCustomization({
        ...previous.customization,
        ...preset.settings,
      }),
    }));
  }, []);

  const resetCustomization = useCallback(() => {
    setResume((previous) => ({
      ...previous,

      customization: getTemplateCustomization(previous.template),
    }));
  }, []);

  // ==========================================
  // Section order and visibility
  // ==========================================

  const reorderSections = useCallback((fromIndex, toIndex) => {
    setResume((previous) => ({
      ...previous,

      sectionOrder: moveResumeSection(
        previous.sectionOrder,
        fromIndex,
        toIndex,
        previous.resumeType,
      ),
    }));
  }, []);

  const toggleSectionVisibility = useCallback((sectionId) => {
    if (sectionId === "personalInfo") {
      return;
    }

    setResume((previous) => {
      const allowed = sanitizeSectionOrder(
        previous.sectionOrder,
        previous.resumeType,
      );

      if (!allowed.includes(sectionId)) {
        return previous;
      }

      const hidden = sanitizeHiddenSections(
        previous.hiddenSections,
        previous.resumeType,
      );

      const nextHidden = hidden.includes(sectionId)
        ? hidden.filter((id) => id !== sectionId)
        : [...hidden, sectionId];

      return {
        ...previous,

        hiddenSections: nextHidden,
      };
    });
  }, []);

  const resetSectionLayout = useCallback(() => {
    setResume((previous) => ({
      ...previous,

      sectionOrder: getDefaultSectionOrder(previous.resumeType),

      hiddenSections: [],
    }));
  }, []);

  const resetResumeDesign = useCallback(() => {
    setResume((previous) => ({
      ...previous,

      customization: getTemplateCustomization(previous.template),

      sectionOrder: getDefaultSectionOrder(previous.resumeType),

      hiddenSections: [],
    }));
  }, []);
  // ==========================================
  // Resume actions
  // ==========================================

  // Reset Resume
  // Reset Resume
  const resetResume = useCallback(
    (type) => {
      setResume((previous) => {
        const next = createDefaultResume(type ?? previous.resumeType);

        if (!isCloud) {
          return next;
        }

        return {
          ...next,

          id: previous.id,

          title: previous.title,

          isFavorite: previous.isFavorite ?? false,
        };
      });
    },
    [isCloud],
  );

  // Load Resume
  const loadResume = useCallback((data) => {
    setResume(normalizeResume(data));
  }, []);

  // Clear Resume Content
  const clearResumeContent = useCallback(() => {
    setResume((previous) => {
      const empty = createDefaultResume(previous.resumeType);

      return {
        ...previous,

        personalInfo: empty.personalInfo,
        summary: empty.summary,

        education: [],
        experience: [],
        projects: [],

        skills: empty.skills,

        certifications: [],
        achievements: [],
        languages: [],
      };
    });
  }, []);

  // Fill Demo Content
  const fillDemoContent = useCallback(() => {
    setResume((previous) => {
      const sample = createSampleResume(previous.resumeType);

      return {
        ...previous,

        personalInfo: sample.personalInfo,
        summary: sample.summary,

        education: sample.education,
        experience: sample.experience,
        projects: sample.projects,

        skills: sample.skills,

        certifications: sample.certifications,
        achievements: sample.achievements,
        languages: sample.languages,
      };
    });
  }, []);

  // ==========================================
  // AI suggestions
  // ==========================================

  const applyAISuggestions = useCallback(
    (expectedResumeId, suggestions, approvedIds) => {
      setResume((previous) => {
        if (previous.id !== expectedResumeId) {
          return previous;
        }

        const result = applyApprovedSuggestions(
          previous,
          suggestions,
          approvedIds,
        );

        return result.resume;
      });
    },
    [],
  );

  // ==========================================
  // Context value
  // ==========================================
  const value = useMemo(
    () => ({
      // Persistence mode
      persistence,
      isCloud,

      // AI
      applyAISuggestions,

      // New canonical state
      resume,

      // Old component compatibility
      resumeData,
      setResumeData,

      // Resume metadata
      resumeType: resume.resumeType,
      setResumeType,
      setResumeTitle,

      // Personal information
      updatePersonalInfo,

      // Update summary
      updateSummary,

      // Dynamic sections
      addSectionItem,
      updateSectionItem,
      deleteSectionItem,
      reorderSectionItems,

      // Skills
      addSkill,
      removeSkill,
      updateSkills,

      // Template
      template: resume.template,
      setTemplate,

      // Customization
      customization: resume.customization,
      updateCustomization,
      applyCustomizationPreset,
      resetCustomization,
      resetSectionLayout,
      resetResumeDesign,

      // Section management
      reorderSections,
      toggleSectionVisibility,

      // Resume actions
      resetResume,
      loadResume,
      clearResumeContent,
      fillDemoContent,

      // Autosave
      saveStatus,
      lastSavedAt,
      saveNow,
    }),
    [
      resume,
      persistence,
      applyAISuggestions,
      isCloud,
      resumeData,
      setResumeData,
      setResumeType,
      setResumeTitle,
      updatePersonalInfo,
      updateSummary,
      addSectionItem,
      updateSectionItem,
      deleteSectionItem,
      reorderSectionItems,
      addSkill,
      removeSkill,
      updateSkills,
      setTemplate,
      updateCustomization,
      applyCustomizationPreset,
      resetCustomization,
      reorderSections,
      toggleSectionVisibility,
      resetSectionLayout,
      resetResumeDesign,
      resetResume,
      loadResume,
      clearResumeContent,
      fillDemoContent,
      saveStatus,
      lastSavedAt,
      saveNow,
    ],
  );

  return (
    <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>
  );
};

export default ResumeProvider;
