import {
  useState,
} from "react";

import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  LockKeyhole,
  RotateCcw,
} from "lucide-react";

import Button from "../../common/Button.jsx";

import ConfirmDialog from "../../common/ConfirmDialog.jsx";

import CustomizationSection from "./CustomizationSection.jsx";

import useCustomization from "../../../hooks/useCustomization.js";

import useResume from "../../../hooks/useResume.js";

import {
  BUILDER_SECTIONS,
} from "../../../constants/builder.js";

import {
  hasSectionData,
} from "../../../utils/resumeRendering.js";

const SectionSettings = () => {
  const { resume } = useResume();

  const {
    sectionOrder,
    hiddenSections,

    moveSectionUp,
    moveSectionDown,

    toggleSectionVisibility,

    resetSectionLayout,
  } = useCustomization();

  const [confirmReset, setConfirmReset] =
    useState(false);

  const controlClass =
    "flex size-8 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div className="space-y-5">

      <CustomizationSection
        title="Section Order & Visibility"
        description="Arrange your resume sections and choose which ones appear in the document."
      >

        <div className="space-y-2">

          {sectionOrder.map((id, index) => {
            const section =
              BUILDER_SECTIONS[id];

            if (!section) return null;

            const Icon = section.icon;

            const locked =
              id === "personalInfo";

            const hidden =
              hiddenSections.includes(id);

            const hasContent =
              hasSectionData(resume, id);

            return (
              <div
                key={id}
                className={`flex min-w-0 flex-wrap items-center gap-2 rounded-xl border p-3 ${
                  hidden
                    ? "border-slate-200 bg-slate-50"
                    : "border-slate-200 bg-white"
                }`}
              >

                <Icon
                  size={17}
                  className="shrink-0 text-slate-500"
                />

                <div className="min-w-24 flex-1">

                  <p className="text-xs font-semibold text-slate-700">
                    {section.shortLabel}
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    {locked
                      ? "Fixed position"
                      : hidden
                        ? "Hidden from resume"
                        : hasContent
                          ? "Visible"
                          : "Empty section"}
                  </p>

                </div>

                {locked ? (
                  <LockKeyhole
                    size={15}
                    className="text-slate-400"
                    aria-label="Personal information is locked"
                  />
                ) : (
                  <div className="flex items-center gap-0.5">

                    <button
                      type="button"
                      title="Move up"
                      aria-label={`Move ${section.label} up`}
                      disabled={index <= 1}
                      className={controlClass}
                      onClick={() =>
                        moveSectionUp(index)
                      }
                    >
                      <ArrowUp size={15} />
                    </button>

                    <button
                      type="button"
                      title="Move down"
                      aria-label={`Move ${section.label} down`}
                      disabled={
                        index === sectionOrder.length - 1
                      }
                      className={controlClass}
                      onClick={() =>
                        moveSectionDown(index)
                      }
                    >
                      <ArrowDown size={15} />
                    </button>

                    <button
                      type="button"
                      aria-label={`${section.label} visibility`}
                      aria-pressed={!hidden}
                      title={
                        hidden
                          ? "Show section"
                          : "Hide section"
                      }
                      className={`${controlClass} ${
                        hidden
                          ? "text-slate-400"
                          : "text-indigo-600"
                      }`}
                      onClick={() =>
                        toggleSectionVisibility(id)
                      }
                    >

                      {hidden ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}

                    </button>

                  </div>
                )}

              </div>
            );
          })}

        </div>

        <Button
          variant="outline"
          fullWidth
          leftIcon={<RotateCcw size={15} />}
          onClick={() =>
            setConfirmReset(true)
          }
        >
          Restore Default Order
        </Button>

      </CustomizationSection>

      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">

        <p className="text-xs leading-relaxed text-indigo-700">
          Hidden sections remain saved and
          editable. Empty sections are
          automatically excluded from the
          rendered resume.
        </p>

      </div>

      {confirmReset && (
        <ConfirmDialog
          open
          title="Restore Default Section Layout?"
          description="This will restore the default section order and show all sections again. No resume information will be deleted."
          confirmText="Restore Layout"
          onClose={() =>
            setConfirmReset(false)
          }
          onConfirm={() => {
            resetSectionLayout();
            setConfirmReset(false);
          }}
        />
      )}

    </div>
  );
};

export default SectionSettings;