import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { skipToken } from "@reduxjs/toolkit/query";
import { TEMPLATES } from "../constants/templates.js";
import { filterTemplates } from "../utils/templateUtils.js";
import {
  selectResumeAccountId,
  selectResumeEpoch,
} from "../features/resumes/resumeScope.js";
import { useListTemplatesQuery } from "../features/templates/templateApi.js";

export default function useTemplateGallery() {
  const accountId = useSelector(selectResumeAccountId);
  const epoch = useSelector(selectResumeEpoch);
  const enabled = Boolean(accountId) && Number.isSafeInteger(epoch);
  const args = useMemo(
    () => (enabled ? { scope: { accountId, epoch } } : skipToken),
    [enabled, accountId, epoch],
  );
  const query = useListTemplatesQuery(args, { refetchOnMountOrArgChange: 60 });

  // Local templates are safe (no account data) and available during fetch/offline.
  const catalog = query.currentData ?? TEMPLATES;
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [previewId, setPreviewId] = useState(null);
  const templates = useMemo(
    () => filterTemplates(catalog, { search, category }),
    [catalog, search, category],
  );
  const previewTemplate =
    catalog.find((template) => template.id === previewId) ?? null;
  const openPreview = useCallback((template) => setPreviewId(template.id), []);
  const closePreview = useCallback(() => setPreviewId(null), []);
  const resetFilters = useCallback(() => {
    setSearch("");
    setCategory("all");
  }, []);

  return {
    catalog,
    templates,
    totalTemplates: catalog.length,
    search,
    setSearch,
    category,
    setCategory,
    previewTemplate,
    openPreview,
    closePreview,
    resetFilters,
    fetching: query.isFetching,
    catalogError: enabled && query.isError,
    usingFallback: !query.currentData,
    retry: query.refetch,
  };
}
