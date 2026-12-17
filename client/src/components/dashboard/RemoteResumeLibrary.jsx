import { useState } from "react";

import { useNavigate } from "react-router";

import {
  FileText,
  Plus,
  Search,
  Star,
  GraduationCap,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import Button from "../common/Button.jsx";

import Loader from "../common/Loader.jsx";

import AIQuotaCard from "../ai/AIQuotaCard.jsx";

import CloudResumeCard from "./CloudResumeCard.jsx";

import ImportLocalResumes from "./ImportLocalResumes.jsx";

import useRemoteResumes from "../../hooks/useRemoteResumes.js";

import {
  getTemplateCustomization,
} from "../../utils/customizationUtils.js";

import {
  createDefaultResume,
} from "../../constants/defaultResume.js";

import {
  getTemplateById,
  normalizeTemplateId,
} from "../../constants/templates.js";

import {
  clearPendingTemplate,
} from "../../services/templateSelection.js";

const CREATE_OPTIONS = [
  {
    type: "fresher",
    title: "Fresher Resume",
    description:
      "Highlight your education, skills and projects.",
    icon: GraduationCap,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    type: "experienced",
    title: "Experienced Resume",
    description:
      "Showcase your experience and professional achievements.",
    icon: BriefcaseBusiness,
    color: "bg-violet-50 text-violet-600",
  },
];

const filterClass =
  "h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none sm:w-auto";

const RemoteResumeLibrary = ({
  initialTemplate = null,
}) => {
  const navigate = useNavigate();

  const library = useRemoteResumes();

  const [pendingTemplate, setPendingTemplate] =
    useState(initialTemplate);

  const [creating, setCreating] =
    useState(false);

  const [actionError, setActionError] =
    useState("");

  const busy =
    library.mutating || creating;

  function openResume(resume) {
    const params = new URLSearchParams({
      id: resume.id,
      type: resume.resumeType,
    });

    navigate(`/builderpage?${params}`);
  }

  function openATS(resume) {
    navigate(
      `/ats?id=${encodeURIComponent(resume.id)}`
    );
  }

  function clearTemplateSelection() {
    clearPendingTemplate();

    setPendingTemplate(null);
  }

  async function create(type) {
    if (busy) return;

    setCreating(true);
    setActionError("");

    try {
      const draft =
        createDefaultResume(type);

      const templateId =
        normalizeTemplateId(
          pendingTemplate ??
          (
            type === "fresher"
              ? "fresher"
              : "classic"
          )
        );

      draft.template = templateId;

      draft.customization =
        getTemplateCustomization(templateId);

      const resume =
        await library.create(draft);

      try {
        clearTemplateSelection();
      } catch {
        // Resume was created successfully.
        // Storage cleanup must not prevent opening it.
      }

      openResume(resume);

    } catch (error) {
      setActionError(
        error.message ||
        "Unable to create resume."
      );

    } finally {
      setCreating(false);
    }
  }

  async function remove(resume) {
    if (busy) return;

    const confirmed = window.confirm(
      `Delete "${resume.title}"?`
    );

    if (!confirmed) return;

    try {
      await library.remove(resume);

      if (
        library.resumes.length === 1 &&
        library.query.page > 1
      ) {
        library.changeFilter(
          "page",
          library.query.page - 1
        );
      }

    } catch {
      // The library hook displays the error.
    }
  }

  async function duplicate(resume) {
    if (busy) return;

    try {
      await library.duplicate(resume);
    } catch {
      // The library hook displays the error.
    }
  }

  async function favorite(resume) {
    if (busy) return;

    try {
      await library.favorite(resume);
    } catch {
      // The library hook displays the error.
    }
  }

  const selectedTemplate =
    pendingTemplate
      ? getTemplateById(pendingTemplate)
      : null;

  return (
    <div className="min-w-0 space-y-8">

      {/* Workspace Overview */}

      <section
        aria-label="Workspace overview"
        className="grid min-w-0 gap-4 sm:grid-cols-2"
      >

        <article className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">

          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileText size={23} />
          </div>

          <div className="min-w-0">

            <p className="text-sm text-slate-500">
              Matching Resumes
            </p>

            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
              {library.loading
                ? "—"
                : library.meta?.total ?? 0}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Based on current library filters
            </p>

          </div>

        </article>

        <AIQuotaCard />

      </section>

      {/* Create Resume */}

      <section
        id="create-resume"
        className="scroll-mt-24 space-y-4"
      >

        <div>

          <h2 className="text-xl font-bold text-slate-900">
            Create a Resume
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Choose your career stage to get started.
          </p>

        </div>

        {/* Pending Template */}

        {selectedTemplate && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4">

            <div className="min-w-0">

              <p className="text-sm font-semibold text-indigo-800">
                Selected template: {selectedTemplate.name}
              </p>

              <p className="mt-1 text-xs text-indigo-700">
                This template will be used for your new resume.
              </p>

            </div>

            <div className="flex flex-wrap gap-2">

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/templates")}
              >
                Change
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  try {
                    clearTemplateSelection();
                  } catch (error) {
                    setActionError(error.message);
                  }
                }}
              >
                Clear
              </Button>

            </div>

          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
          >
            {actionError}
          </div>
        )}

        <div className="grid min-w-0 gap-4 md:grid-cols-2">

          {CREATE_OPTIONS.map(item => {
            const Icon = item.icon;

            return (
              <article
                key={item.type}
                className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >

                <div className={`mb-4 grid size-12 place-items-center rounded-xl ${item.color}`}>
                  <Icon size={25} />
                </div>

                <h3 className="text-base font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">
                  {item.description}
                </p>

                <Button
                  className="mt-5 self-start"
                  disabled={busy}
                  leftIcon={<Plus size={16} />}
                  onClick={() => create(item.type)}
                >
                  Create Resume
                </Button>

              </article>
            );
          })}

        </div>

      </section>

      {/* Local migration */}

      <ImportLocalResumes
        onImported={library.reload}
      />

      {/* Cloud Resume Library */}

      <section
        id="my-resumes"
        className="scroll-mt-24 space-y-5"
      >

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>

            <h2 className="text-xl font-bold text-slate-900">
              My Resumes
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage resumes saved in your account.
            </p>

          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={library.loading}
            onClick={library.reload}
          >
            Refresh
          </Button>

        </div>

        {/* Search and Filters */}

        <div className="grid min-w-0 gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex sm:flex-wrap">

          <div className="relative min-w-0 flex-1 sm:min-w-48">

            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search resumes"
              placeholder="Search resumes..."
              value={library.query.search}
              onChange={event =>
                library.changeFilter(
                  "search",
                  event.target.value
                )
              }
              className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
            />

          </div>

          <select
            aria-label="Resume type"
            value={library.query.type}
            className={filterClass}
            onChange={event =>
              library.changeFilter(
                "type",
                event.target.value
              )
            }
          >
            <option value="all">
              All Types
            </option>

            <option value="fresher">
              Fresher
            </option>

            <option value="experienced">
              Experienced
            </option>
          </select>

          <select
            aria-label="Sort resumes"
            value={library.query.sort}
            className={filterClass}
            onChange={event =>
              library.changeFilter(
                "sort",
                event.target.value
              )
            }
          >
            <option value="recent">
              Recently Updated
            </option>

            <option value="oldest">
              Oldest
            </option>

            <option value="title">
              Title A–Z
            </option>
          </select>

          <Button
            variant={
              library.query.favorite === "true"
                ? "secondary"
                : "outline"
            }
            className="min-h-11"
            aria-pressed={
              library.query.favorite === "true"
            }
            leftIcon={<Star size={16} />}
            onClick={() =>
              library.changeFilter(
                "favorite",

                library.query.favorite === "true"
                  ? "all"
                  : "true"
              )
            }
          >
            Favorites
          </Button>

        </div>

        {/* Errors */}

        {library.error && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
          >

            <AlertCircle
              size={18}
              className="shrink-0"
            />

            <span className="min-w-0 flex-1 break-words">
              {library.error}
            </span>

            <button
              type="button"
              className="font-medium underline"
              onClick={library.reload}
            >
              Retry
            </button>

          </div>
        )}

        {/* Resume Cards */}

        {library.loading ? (

          <Loader
            text="Loading your resumes..."
          />

        ) : !library.resumes.length ? (

          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12">

            <FileText
              size={36}
              className="mx-auto text-slate-400"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No matching resumes
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create a resume or adjust your search filters.
            </p>

          </div>

        ) : (

          <div className="grid min-w-0 auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

            {library.resumes.map(resume => (
              <CloudResumeCard
                key={resume.id}
                resume={resume}

                busy={busy}

                onEdit={openResume}
                onATS={openATS}
                onDuplicate={duplicate}
                onFavorite={favorite}
                onDelete={remove}
              />
            ))}

          </div>

        )}

        {/* Pagination */}

        {library.meta && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">

            <p className="text-xs text-slate-500 sm:text-sm">

              Page {library.meta.page} of{" "}

              {Math.max(
                1,
                library.meta.totalPages
              )}

              {" · "}

              {library.meta.total} resumes

            </p>

            <div className="flex gap-2">

              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={
                  !library.meta.hasPreviousPage ||
                  library.loading
                }
                onClick={() =>
                  library.changeFilter(
                    "page",
                    library.query.page - 1
                  )
                }
              >
                <ChevronLeft size={17} />
              </Button>

              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={
                  !library.meta.hasNextPage ||
                  library.loading
                }
                onClick={() =>
                  library.changeFilter(
                    "page",
                    library.query.page + 1
                  )
                }
              >
                <ChevronRight size={17} />
              </Button>

            </div>

          </div>
        )}

      </section>

    </div>
  );
};

export default RemoteResumeLibrary;