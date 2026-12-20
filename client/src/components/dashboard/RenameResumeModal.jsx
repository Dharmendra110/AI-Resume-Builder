import { useState } from "react";

import Modal from "../common/Modal.jsx";

import Button from "../common/Button.jsx";

import { MAX_RESUME_TITLE_LENGTH } from "../../constants/dashboard.js";

const RenameResumeModal = ({ resume, onClose, onConfirm }) => {
  const [title, setTitle] = useState(resume.title ?? "");

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      setError("Resume title is required.");

      return;
    }

    setSaving(true);
    setError("");
    try {
      const success = await onConfirm(resume.id, cleanTitle);
      if (success === false) throw new Error("Unable to rename resume.");
      onClose();
    } catch (error) {
      setError(
        error.statusCode === 409
          ? "The resume changed. Close this dialog and reopen it after refreshing the list."
          : error.message || "Unable to rename resume.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      closeOnBackdrop={!saving}
      closeOnEscape={!saving}
      showCloseButton={!saving}
      title="Rename Resume"
      description="Choose a meaningful title for your resume."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
            disabled={saving}
            value={title}
            maxLength={MAX_RESUME_TITLE_LENGTH}
            onChange={(event) => {
              setTitle(event.target.value);
              setError("");
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "rename-error" : undefined}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />

          <p className="mt-2 text-right text-xs text-slate-400">
            {title.length}/{MAX_RESUME_TITLE_LENGTH}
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
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={saving || !title.trim()}
            loading={saving}
          >
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default RenameResumeModal;
