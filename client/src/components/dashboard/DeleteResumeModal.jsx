import {
  useState,
} from "react";

import {
  Trash2,
} from "lucide-react";

import Modal from "../common/Modal.jsx";

import Button from "../common/Button.jsx";

const DeleteResumeModal = ({
  resume,
  onClose,
  onConfirm,
}) => {
  const [error, setError] = useState("");

  const handleDelete = () => {
    const success = onConfirm(resume.id);

    if (!success) {
      setError("Unable to delete resume.");
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Delete Resume"
    >
      <div className="space-y-5">

        <div className="flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">

          <Trash2 size={26} />

        </div>

        <p className="text-sm leading-relaxed text-slate-600">
          Are you sure you want to delete{" "}

          <strong className="text-slate-900">
            {resume.title}
          </strong>
          ?

          This action cannot be undone.
        </p>

        {error && (
          <p
            role="alert"
            className="text-sm text-red-600"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3">

          <Button
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={handleDelete}
          >
            Delete Resume
          </Button>

        </div>

      </div>
    </Modal>
  );
};

export default DeleteResumeModal;