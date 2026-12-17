import {
  useState,
} from "react";

import {
  FileText,
  RotateCcw,
} from "lucide-react";

import Button from "../../common/Button.jsx";
import ConfirmDialog from "../../common/ConfirmDialog.jsx";

import useResume from "../../../hooks/useResume.js";

const BuilderActions = () => {
  const {
    fillDemoContent,
    clearResumeContent,
  } = useResume();

  const [action, setAction] =
    useState(null);

  const isReset = action === "reset";

  const handleConfirm = () => {
    if (action === "demo") {
      fillDemoContent();
    }

    if (action === "reset") {
      clearResumeContent();
    }

    setAction(null);
  };

  return (
    <>

      <div className="flex flex-wrap items-center gap-2">

        <Button
          variant="outline"
          size="sm"
          leftIcon={<FileText size={15} />}
          onClick={() =>
            setAction("demo")
          }
        >
          Fill Demo
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="text-red-500 hover:bg-red-50 hover:text-red-600"
          leftIcon={<RotateCcw size={15} />}
          onClick={() =>
            setAction("reset")
          }
        >
          Reset
        </Button>

      </div>

      {action && (
        <ConfirmDialog
          open
          title={
            isReset
              ? "Clear Resume Content?"
              : "Fill Sample Resume?"
          }
          description={
            isReset
              ? "All entered resume information will be cleared. Your resume record and selected template will remain."
              : "Your current resume information will be replaced with fictional sample data. Duplicate your resume first if you want to preserve the existing information."
          }
          confirmText={
            isReset
              ? "Clear Content"
              : "Fill Demo"
          }
          variant={
            isReset
              ? "danger"
              : "primary"
          }
          onClose={() =>
            setAction(null)
          }
          onConfirm={handleConfirm}
        />
      )}

    </>
  );
};

export default BuilderActions;