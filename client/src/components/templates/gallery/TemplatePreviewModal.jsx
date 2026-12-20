import { memo, useMemo, useState } from "react";

import { ArrowRight, Palette } from "lucide-react";

import Modal from "../../common/Modal.jsx";
import Button from "../../common/Button.jsx";

import ScaledResumePreview from "./ScaledResumePreview.jsx";

import { createTemplatePreviewData } from "../../../utils/templateUtils.js";

const TemplatePreviewModal = ({
  template,
  resume,

  selectionMode = "create",
  disabled = false,
  onClose,
  onSelect,
}) => {
  const [useDefaultColor, setUseDefaultColor] = useState(
    selectionMode === "create",
  );

  const preview = useMemo(
    () =>
      createTemplatePreviewData(resume, template.id, {
        useDefaultColor,
      }),
    [resume, template.id, useDefaultColor],
  );

  const handleSelect = async () => {
    if (disabled) return;

    await onSelect(template, {
      useDefaultColor,
    });
  };

  return (
    <Modal
      open
      size="xl"
      title={`${template.name} Template`}
      description={template.description}
      onClose={() => {
        if (!disabled) {
          onClose();
        }
      }}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>

          <Button
            loading={disabled}
            disabled={disabled}
            loadingText="Applying..."
            onClick={handleSelect}
            rightIcon={<ArrowRight size={16} />}
          >
            {selectionMode === "apply" ? "Apply Template" : "Use This Template"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-slate-500" />

            <span className="text-sm font-medium text-slate-700">
              Accent Color
            </span>

            <span
              aria-label={`Current preview color ${preview.customization.accentColor}`}
              className="size-5 rounded-full border border-slate-200"
              style={{
                backgroundColor: preview.customization.accentColor,
              }}
            />
          </div>

          {selectionMode === "apply" && (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={useDefaultColor}
                onChange={(event) => setUseDefaultColor(event.target.checked)}
                className="size-4 accent-indigo-600"
              />
              Use recommended template color
            </label>
          )}
        </div>

        {/* Actual Resume Preview */}

        <div className="max-h-[60dvh] overflow-auto rounded-xl bg-slate-200 p-3 sm:p-5">
          <ScaledResumePreview
            resume={preview}
            templateId={template.id}
            interactive={false}
            className="mx-auto max-w-[794px]"
          />
        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          {selectionMode === "apply"
            ? "Applying this template changes the design without removing your existing resume information."
            : "This preview uses fictional sample data. Your new resume will start with empty editable fields."}
        </p>
      </div>
    </Modal>
  );
};

export default memo(TemplatePreviewModal);
