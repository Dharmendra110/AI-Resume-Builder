import { useState, useEffect, useRef } from "react";

import useAuth from "../../hooks/useAuth.js";
import { CloudUpload } from "lucide-react";

import Button from "../common/Button.jsx";
import useCloudResumeCommands from "../../hooks/useCloudResumeCommands.js";

import {
  readLocalResumes,
  migrateLocalResumes,
} from "../../services/resumeMigration.js";

const ImportLocalResumes = ({ onImported }) => {
  const { user } = useAuth();
  const { importCloudResumes } = useCloudResumeCommands();

  const controllerRef = useRef(null);

  const [confirmed, setConfirmed] = useState(false);

  const [error, setError] = useState("");
  const [resumes] = useState(readLocalResumes);

  const [selected, setSelected] = useState([]);

  const [open, setOpen] = useState(false);

  const [loading, setLoading] = useState(false);

  const [results, setResults] = useState([]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  function toggle(id) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id],
    );
  }

  async function handleImport() {
    if (
      !user?.id ||
      !confirmed ||
      !selected.length ||
      loading ||
      controllerRef.current
    ) {
      return;
    }

    const controller = new AbortController();

    controllerRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const report = await migrateLocalResumes(selected, {
        expectedAccountId: user.id,

        signal: controller.signal,

        importBatch: importCloudResumes,
      });

      if (controller.signal.aborted) {
        return;
      }

      setResults(report);

      onImported?.();
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error.message || "Import could not be completed.");

        onImported?.();
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;

        setLoading(false);
      }
    }
  }

  if (!resumes.length) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-slate-900">
            Local resumes available
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Import resumes from this device into your current account.
          </p>
        </div>

        <Button
          variant="outline"
          leftIcon={<CloudUpload size={16} />}
          disabled={loading}
          onClick={() => setOpen((value) => !value)}
        >
          Review Local Resumes
        </Button>
      </div>

      {open && (
        <div className="mt-5 space-y-4">
          <p className="text-sm text-slate-600">
            Only select documents that belong to you. Imported documents will be
            stored in your cloud account.
          </p>

          {resumes.map((resume) => (
            <label
              key={resume.id}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
            >
              <input
                type="checkbox"
                checked={selected.includes(resume.id)}
                disabled={loading}
                onChange={() => toggle(resume.id)}
                className="size-4 accent-indigo-600"
              />

              <span className="text-sm font-medium">
                {resume.title || "Untitled Resume"}
              </span>
            </label>
          ))}

          {/* Ownership Confirmation */}

          <label className="flex items-start gap-3 rounded-xl bg-white p-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={loading}
              onChange={(event) => setConfirmed(event.target.checked)}
              className="mt-1 size-4 accent-indigo-600"
            />

            <span>
              These resumes belong to me, and I want to import them into{" "}
              {user?.email}.
            </span>
          </label>

          {/* Import Error */}

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <Button
            loading={loading}
            disabled={loading || !confirmed || !selected.length}
            onClick={handleImport}
          >
            Import {selected.length} Selected
          </Button>

          {results.length > 0 && (
            <div
              role="status"
              className="space-y-2 rounded-xl bg-white p-4 text-sm"
            >
              {results.map((item, index) => (
                <p key={`${item.id}-${index}`}>
                  {resumes.find((resume) => resume.id === item.id)?.title}

                  {" — "}

                  {item.status}

                  {item.reason && ` (${item.reason})`}
                </p>
              ))}
            </div>
          )}

          <p className="text-xs text-slate-500">
            Original local copies will remain on this device.
          </p>
        </div>
      )}
    </section>
  );
};

export default ImportLocalResumes;
