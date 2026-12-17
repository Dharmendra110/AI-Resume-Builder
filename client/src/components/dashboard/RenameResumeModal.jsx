import {
  useState,
} from "react";

import Modal from "../common/Modal.jsx";

import Button from "../common/Button.jsx";

import {
  MAX_RESUME_TITLE_LENGTH,
} from "../../constants/dashboard.js";

const RenameResumeModal = ({
  resume,
  onClose,
  onConfirm,
}) => {
  const [title, setTitle] = useState(
    resume.title ?? ""
  );

  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleanTitle = title.trim();

    if (!cleanTitle) {
      setError("Resume title is required.");

      return;
    }

    const success = onConfirm(
      resume.id,
      cleanTitle
    );

    if (!success) {
      setError("Unable to rename resume.");
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Rename Resume"
      description="Choose a meaningful title for your resume."
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >

        <div>

          <label
            htmlFor="resume-title"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Resume Title
          </label>

          <input
            id="resume-title"
            type="text"
            autoFocus
            value={title}
            maxLength={MAX_RESUME_TITLE_LENGTH}
            onChange={(event) => {
              setTitle(event.target.value);
              setError("");
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? "rename-error" : undefined
            }
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />

          <p className="mt-2 text-right text-xs text-slate-400">
            {title.length}/
            {MAX_RESUME_TITLE_LENGTH}
          </p>

          {error && (
            <p
              id="rename-error"
              role="alert"
              className="mt-2 text-sm text-red-600"
            >
              {error}
            </p>
          )}

        </div>

        <div className="flex justify-end gap-3">

          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={!title.trim()}
          >
            Save Changes
          </Button>

        </div>

      </form>
    </Modal>
  );
};

export default RenameResumeModal;