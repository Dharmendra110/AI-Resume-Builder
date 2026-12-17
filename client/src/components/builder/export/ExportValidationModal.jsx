import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Printer,
} from "lucide-react";

import Modal from "../../common/Modal.jsx";

import Button from "../../common/Button.jsx";

const ExportValidationModal = ({
  open,

  report,

  pageCount,

  onClose,

  onConfirm,
}) => {
  if (!open || !report) {
    return null;
  }

  const {
    errors,
    warnings,
  } = report;

  const hasErrors =
    errors.length > 0;

  return (
    <Modal
      open={open}
      size="lg"
      title={
        hasErrors
          ? "Review Resume Before Export"
          : "Resume Export Review"
      }
      description={
        hasErrors
          ? "Resolve the required fields before exporting your resume."
          : "Review the document recommendations before printing."
      }
      onClose={onClose}
      footer={
        <>

          <Button
            variant="outline"
            onClick={onClose}
          >
            {hasErrors
              ? "Back to Editor"
              : "Cancel"}
          </Button>

          {!hasErrors && (
            <Button
              leftIcon={
                <Printer size={16} />
              }
              onClick={onConfirm}
            >
              Continue to PDF
            </Button>
          )}

        </>
      }
    >

      <div className="space-y-5">

        {/* Document Summary */}

        <div className="grid grid-cols-3 gap-2">

          <div className="rounded-xl bg-slate-50 p-3">

            <p className="text-xs text-slate-500">
              Pages
            </p>

            <p className="mt-1 text-xl font-bold">
              {pageCount}
            </p>

          </div>

          <div className="rounded-xl bg-red-50 p-3">

            <p className="text-xs text-red-600">
              Errors
            </p>

            <p className="mt-1 text-xl font-bold text-red-700">
              {errors.length}
            </p>

          </div>

          <div className="rounded-xl bg-amber-50 p-3">

            <p className="text-xs text-amber-700">
              Warnings
            </p>

            <p className="mt-1 text-xl font-bold text-amber-800">
              {warnings.length}
            </p>

          </div>

        </div>

        {/* Errors */}

        {hasErrors && (
          <section className="space-y-3">

            <h3 className="flex items-center gap-2 text-sm font-semibold text-red-700">

              <AlertCircle size={18} />

              Required Fixes

            </h3>

            {errors.map((error, index) => (
              <div
                key={`${error.label}-${index}`}
                className="rounded-xl border border-red-100 bg-red-50 p-3"
              >

                <p className="text-xs font-semibold text-red-800">
                  {error.label}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-red-700">
                  {error.message}
                </p>

              </div>
            ))}

          </section>
        )}

        {/* Warnings */}

        {warnings.length > 0 && (
          <section className="space-y-3">

            <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-700">

              <AlertTriangle size={18} />

              Recommendations

            </h3>

            {warnings.map(
              (warning, index) => (
                <div
                  key={`${warning.label}-${index}`}
                  className="rounded-xl border border-amber-100 bg-amber-50 p-3"
                >

                  <p className="text-xs font-semibold text-amber-800">
                    {warning.label}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-amber-700">
                    {warning.message}
                  </p>

                </div>
              )
            )}

          </section>
        )}

        {/* Valid Resume */}

        {!hasErrors && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">

            <CheckCircle2
              size={20}
              className="shrink-0 text-emerald-600"
            />

            <p className="text-sm text-emerald-700">
              Required resume fields have passed
              validation. Review the recommendations
              before continuing.
            </p>

          </div>
        )}

        <p className="text-xs leading-relaxed text-slate-500">
          Select Save as PDF in your browser's
          print dialog to save the document.
        </p>

      </div>

    </Modal>
  );
};

export default ExportValidationModal;