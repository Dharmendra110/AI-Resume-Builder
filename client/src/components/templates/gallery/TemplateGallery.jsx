import { SearchX } from "lucide-react";

import Button from "../../common/Button.jsx";

import TemplateCard from "./TemplateCard.jsx";
import TemplateFilters from "./TemplateFilters.jsx";
import TemplatePreviewModal from "./TemplatePreviewModal.jsx";

import useTemplateGallery from "../../../hooks/useTemplateGallery.js";

import { createTemplatePreviewData } from "../../../utils/templateUtils.js";

const TemplateGallery = ({
  resume,
  selectedTemplate,

  selectionMode = "create",
  disabled = false,

  onSelect,
}) => {
  const gallery = useTemplateGallery();

  const isCreating = selectionMode === "create";

  const handleSelect = async (template, options = {}) => {
    if (disabled) return false;

    const success = await onSelect(template, {
      useDefaultColor: isCreating,
      ...options,
    });

    if (success !== false) {
      gallery.closePreview();
    }

    return success;
  };

  return (
    <div className="space-y-6">
      <TemplateFilters
        search={gallery.search}
        category={gallery.category}
        onSearchChange={gallery.setSearch}
        onCategoryChange={gallery.setCategory}
      />

      <p role="status" className="text-sm text-slate-500">
        Showing {gallery.templates.length} of {gallery.totalTemplates} templates
      </p>

      {gallery.templates.length > 0 ? (
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {gallery.templates.map((template) => {
            const previewResume = createTemplatePreviewData(
              resume,
              template.id,
              {
                useDefaultColor: isCreating,
              },
            );

            return (
              <TemplateCard
                key={template.id}
                template={template}
                resume={previewResume}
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
        <TemplatePreviewModal
          key={gallery.previewTemplate.id}
          template={gallery.previewTemplate}
          resume={resume}
          selectionMode={selectionMode}
          disabled={disabled}
          onClose={gallery.closePreview}
          onSelect={handleSelect}
        />
      )}
    </div>
  );
};

export default TemplateGallery;
