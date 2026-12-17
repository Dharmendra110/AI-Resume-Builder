import {
  useState,
} from "react";

import {
  RotateCcw,
} from "lucide-react";

import Button from "../../common/Button.jsx";

import ConfirmDialog from "../../common/ConfirmDialog.jsx";

import useCustomization from "../../../hooks/useCustomization.js";

const ResetSettings = () => {
  const {
    resetCustomization,
    resetResumeDesign,
  } = useCustomization();

  const [action, setAction] =
    useState(null);

  const resetEverything =
    action === "all";

  const handleConfirm = () => {
    if (resetEverything) {
      resetResumeDesign();
    } else {
      resetCustomization();
    }

    setAction(null);
  };

  return (
    <>

      <div className="space-y-2">

        <Button
          variant="outline"
          fullWidth
          leftIcon={<RotateCcw size={15} />}
          onClick={() =>
            setAction("style")
          }
        >
          Reset Style Settings
        </Button>

        <Button
          variant="ghost"
          fullWidth
          className="text-red-600 hover:bg-red-50"
          onClick={() =>
            setAction("all")
          }
        >
          Reset All Design Settings
        </Button>

      </div>

      {action && (
        <ConfirmDialog
          open
          title={
            resetEverything
              ? "Reset All Design Settings?"
              : "Reset Style Settings?"
          }
          description={
            resetEverything
              ? "Typography, colors, spacing, section order and visibility will be restored. Your selected template and resume content will remain unchanged."
              : "Font, color and spacing settings will return to the selected template defaults."
          }
          confirmText="Reset Settings"
          onClose={() =>
            setAction(null)
          }
          onConfirm={handleConfirm}
        />
      )}

    </>
  );
};

export default ResetSettings;