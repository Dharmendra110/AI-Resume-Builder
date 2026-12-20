import RenderProfile from "../../performance/RenderProfile.jsx";
import { lazy, memo, Suspense, useCallback, useMemo } from "react";
import { SearchX } from "lucide-react";

import Button from "../../common/Button.jsx";

import TemplateCard from "./TemplateCard.jsx";
import TemplateFilters from "./TemplateFilters.jsx";
import FeatureLoadBoundary from "../../common/FeatureLoadBoundary.jsx";
import Loader from "../../common/Loader.jsx";

import useTemplateGallery from "../../../hooks/useTemplateGallery.js";

import { createTemplatePreviewData } from "../../../utils/templateUtils.js";

const TemplatePreviewModal = lazy(() => import("./TemplatePreviewModal.jsx"));

const TemplateGallery = ({
  resume,
  selectedTemplate,

  selectionMode = "create",
  disabled = false,

  onSelect,
}) => {
  const gallery = useTemplateGallery();
  const { closePreview } = gallery;

  const isCreating = selectionMode === "create";

  const handleSelect = useCallback(
    async (template, options = {}) => {
      if (disabled) return false;

      const success = await onSelect(template, {
        useDefaultColor: isCreating,
        ...options,
      });

      if (success !== false) {
        closePreview();
      }

      return success;
    },
    [disabled, isCreating, onSelect, closePreview],
  );

  const previews = useMemo(
    () =>
      Object.fromEntries(
        gallery.catalog.map(({ id }) => [
          id,
          createTemplatePreviewData(resume, id, {
            useDefaultColor: isCreating,
          }),
        ]),
      ),
    [gallery.catalog, resume, isCreating],
  );

  return (
    <RenderProfile name="template-gallery">
      <div className="space-y-6">
        <TemplateFilters
          search={gallery.search}
          category={gallery.category}
          onSearchChange={gallery.setSearch}
          onCategoryChange={gallery.setCategory}
        />

        <p role="status" className="text-sm text-slate-500">
          Showing {gallery.templates.length} of {gallery.totalTemplates}{" "}
          templates
        </p>

        {gallery.catalogError && (
          <div
            role="status"
            className="flex flex-wrap items-center gap-2 text-sm text-slate-600"
          >
            <span>
              {gallery.usingFallback
                ? "Using bundled templates. Catalog is unavailable."
                : "Showing the last loaded catalog."}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={gallery.retry}
              disabled={gallery.fetching}
            >
              Retry catalog
            </Button>
          </div>
        )}

        {gallery.templates.length > 0 ? (
          <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {gallery.templates.map((template) => {
              return (
                <TemplateCard
                  key={template.id}
                  template={template}
                  resume={previews[template.id]}
                  selectionMode={selectionMode}
                  selected={selectedTemplate === template.id}
                  disabled={disabled}
                  onPreview={gallery.openPreview}
                  onSelect={handleSelect}
                />
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
            <SearchX size={36} className="mx-auto text-indigo-500" />

            <h3 className="mt-4 font-semibold text-slate-900">
              No matching templates
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try another search or clear your filters.
            </p>

            <Button
              variant="outline"
              className="mt-5"
              onClick={gallery.resetFilters}
            >
              Clear Filters
            </Button>
          </div>
        )}

        {gallery.previewTemplate && (
          <FeatureLoadBoundary
            key={gallery.previewTemplate.id}
            fallback={
              <div role="alert" className="rounded-xl border p-4">
                <p>
                  Template preview could not load. Close and reload the page to
                  retry.
                </p>
                <Button onClick={closePreview}>Close</Button>
              </div>
            }
          >
            <Suspense
              fallback={
                <div>
                  <Loader message="Loading template preview..." />
                  <Button onClick={closePreview}>Cancel</Button>
                </div>
              }
            >
              <TemplatePreviewModal
                template={gallery.previewTemplate}
                resume={resume}
                selectionMode={selectionMode}
                disabled={disabled}
                onClose={gallery.closePreview}
                onSelect={handleSelect}
              />
            </Suspense>
          </FeatureLoadBoundary>
        )}
      </div>
    </RenderProfile>
  );
};

export default memo(TemplateGallery);
