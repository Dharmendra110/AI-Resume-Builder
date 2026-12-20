import { createDefaultResume, createId } from "../../constants/defaultResume.js";
import { FORM_LIMITS } from "../../constants/formOptions.js";
import { RESUME_TYPES, getDefaultSectionOrder } from "../../constants/resumeSections.js";
import { normalizeTemplateId } from "../../constants/templates.js";
import {
  sanitizeCustomization, sanitizeSectionOrder, sanitizeHiddenSections,
  moveResumeSection, getTemplateCustomization, getCustomizationPreset,
} from "../../utils/customizationUtils.js";
import { normalizeResume } from "../../utils/normalizeResume.js";
import { normalizeStringArray } from "../../utils/resumeUtils.js";
import { createSampleResume } from "../../utils/sampleResume.js";
import { toLegacyResume, fromLegacyResume } from "../../utils/legacyResume.js";
import { applyApprovedSuggestions } from "../../utils/ai/applySuggestions.js";
import { getExpectedAccount } from "../../services/authSession.js";
import { isCurrentResumeScope } from "../resumes/resumeScope.js";
import { defaultResumeData } from "../../context/resumeContextValue.js";
import {
  SECTION_FACTORIES, DYNAMIC_SECTIONS, SKILL_TYPES, isDynamicSection, diffResume,
} from "./editorModel.js";
import { selectEditor, selectEditorResume } from "./resumeEditorSelectors.js";
import {
  editorPatched, itemAdded, itemUpdated, itemRemoved, itemsReordered, editorSaved,
} from "./resumeEditorSlice.js";

const contentKeys = ["personalInfo", "summary", "skills", ...DYNAMIC_SECTIONS];
const pickContent = (resume) =>
  Object.fromEntries(contentKeys.map((key) => [key, resume[key]]));

function uniqueItems(items) {
  const seen = new Set();
  return items.map((item) => {
    const id = typeof item.id === "string" && item.id && !seen.has(item.id)
      ? item.id : createId();
    seen.add(id);
    return id === item.id ? item : { ...item, id };
  });
}

// Commands read the latest store snapshot; React callbacks never capture
// stale resume content. Only plain serializable payloads reach Redux.
export function createEditorCommands(store, editorId, getAccount = getExpectedAccount) {
  function activeEntry() {
    const state = store.getState();
    const entry = selectEditor(state, editorId);

    if (!entry) return null;
    if (entry.persistence !== "cloud") return entry;

    return isCurrentResumeScope(state, {
      accountId: entry.ownerId, epoch: entry.epoch,
    }, getAccount()) ? entry : null;
  }

  function send(action, payload) {
    if (!activeEntry()) return false;
    store.dispatch(action({ editorId, ...payload }));
    return true;
  }

  function change(transform) {
    const entry = activeEntry();
    if (!entry) return false;

    const previous = selectEditorResume(store.getState(), editorId);
    const next = transform(previous, entry);
    if (!next || next === previous) return false;

    const changes = diffResume(previous, next);
    for (const section of DYNAMIC_SECTIONS) {
      if (changes[section]) changes[section] = uniqueItems(changes[section]);
    }

    if (!Object.keys(changes).length) return false;
    return send(editorPatched, { changes });
  }

  function reset(previous, entry, type) {
    const next = createDefaultResume(type ?? previous.resumeType);
    return entry.persistence === "cloud"
      ? { ...next, id: previous.id, title: previous.title, isFavorite: previous.isFavorite ?? false }
      : next;
  }

  function updateSkills(category, values) {
    if (!SKILL_TYPES.includes(category)) return false;
    const normalized = normalizeStringArray(values)
      .filter((skill) => skill.length <= FORM_LIMITS.skillLength)
      .slice(0, FORM_LIMITS.skillsPerCategory);

    return change((previous) => ({
      ...previous, skills: { ...previous.skills, [category]: normalized },
    }));
  }

  return {
    setResumeTitle: (title) => change((previous) => ({ ...previous, title })),
    setResumeType: (type) => {
      if (!Object.values(RESUME_TYPES).includes(type)) return false;
      return change((previous) => previous.resumeType === type ? previous : {
        ...previous, resumeType: type, sectionOrder: getDefaultSectionOrder(type),
      });
    },
    updatePersonalInfo: (field, value) => change((previous) =>
      !Object.hasOwn(previous.personalInfo, field) ? previous : {
        ...previous, personalInfo: { ...previous.personalInfo, [field]: value },
      }),
    updateSummary: (summary) => change((previous) => ({ ...previous, summary })),
    addSectionItem(section, values = {}) {
      const entry = activeEntry();
      if (!entry || !isDynamicSection(section) ||
        entry.sections[section].ids.length >= FORM_LIMITS[section]) return null;

      const item = SECTION_FACTORIES[section]();
      const newItem = { ...item, ...values, id: item.id };
      return send(itemAdded, { section, item: newItem }) ? item.id : null;
    },
    updateSectionItem: (section, id, updates) =>
      send(itemUpdated, { section, id, updates }),
    deleteSectionItem: (section, id) => send(itemRemoved, { section, id }),
    reorderSectionItems: (section, fromIndex, toIndex) =>
      send(itemsReordered, { section, fromIndex, toIndex }),
    updateSkills,
    addSkill(type, skill) {
      if (!SKILL_TYPES.includes(type) || typeof skill !== "string" || !skill.trim() || !activeEntry()) return false;
      const resume = selectEditorResume(store.getState(), editorId);
      return updateSkills(type, [...resume.skills[type], skill.trim()]);
    },
    removeSkill(type, skill) {
      if (!SKILL_TYPES.includes(type) || !activeEntry()) return false;
      const resume = selectEditorResume(store.getState(), editorId);
      return updateSkills(type, resume.skills[type].filter((value) => value !== skill));
    },
    setTemplate(id, { useRecommendedSettings = false } = {}) {
      const template = normalizeTemplateId(id);
      return change((previous) => ({
        ...previous, template,
        customization: useRecommendedSettings
          ? getTemplateCustomization(template) : previous.customization,
      }));
    },
    updateCustomization: (updates) => change((previous) => ({
      ...previous, customization: sanitizeCustomization({ ...previous.customization, ...updates }),
    })),
    applyCustomizationPreset(presetId) {
      const preset = getCustomizationPreset(presetId);
      if (!preset) return false;
      return change((previous) => ({
        ...previous, customization: sanitizeCustomization({ ...previous.customization, ...preset.settings }),
      }));
    },
    resetCustomization: () => change((previous) => ({
      ...previous, customization: getTemplateCustomization(previous.template),
    })),
    reorderSections: (fromIndex, toIndex) => change((previous) => ({
      ...previous, sectionOrder: moveResumeSection(previous.sectionOrder, fromIndex, toIndex, previous.resumeType),
    })),
    toggleSectionVisibility(sectionId) {
      if (sectionId === "personalInfo") return false;
      return change((previous) => {
        if (!sanitizeSectionOrder(previous.sectionOrder, previous.resumeType).includes(sectionId)) return previous;
        const hidden = sanitizeHiddenSections(previous.hiddenSections, previous.resumeType);
        return {
          ...previous,
          hiddenSections: hidden.includes(sectionId)
            ? hidden.filter((id) => id !== sectionId) : [...hidden, sectionId],
        };
      });
    },
    resetSectionLayout: () => change((previous) => ({
      ...previous, sectionOrder: getDefaultSectionOrder(previous.resumeType), hiddenSections: [],
    })),
    resetResumeDesign: () => change((previous) => ({
      ...previous, customization: getTemplateCustomization(previous.template),
      sectionOrder: getDefaultSectionOrder(previous.resumeType), hiddenSections: [],
    })),
    resetResume: (type) => change((previous, entry) => reset(previous, entry, type)),
    loadResume(data) {
      const next = normalizeResume(data);
      return change((previous, entry) =>
        entry.persistence === "cloud" && next.id !== previous.id
          ? previous : next);
    },
    clearResumeContent: () => change((previous) => ({
      ...previous, ...pickContent(createDefaultResume(previous.resumeType)),
    })),
    fillDemoContent: () => change((previous) => ({
      ...previous, ...pickContent(createSampleResume(previous.resumeType)),
    })),
    setResumeData: (update) => change((previous, entry) => {
      if (update === defaultResumeData) return reset(previous, entry);
      const legacy = toLegacyResume(previous);
      const next = typeof update === "function" ? update(legacy) : update;
      return next ? fromLegacyResume(next, previous) : previous;
    }),
    applyAISuggestions(expectedResumeId, suggestions, approvedIds) {
      return change((previous) => previous.id === expectedResumeId
        ? applyApprovedSuggestions(previous, suggestions, approvedIds).resume : previous);
    },
    markSaved(snapshot) {
      const entry = activeEntry();
      if (!entry || selectEditorResume(store.getState(), editorId) !== snapshot) return false;
      return send(editorSaved, { version: entry.editVersion });
    },
  };
}
