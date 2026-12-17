import {
  CheckCircle2,
  FileText,
  Sparkles,
} from "lucide-react";

import ProgressBar from "../common/ProgressBar.jsx";

const PreviewField = ({
  label,
  value,
}) => {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-medium text-slate-500">
        {label}
      </p>

      <div className="truncate rounded-md border border-slate-200 bg-white px-2 py-2 text-[10px] text-slate-700">
        {value}
      </div>
    </div>
  );
};

const ResumeSection = ({
  title,
  children,
}) => {
  return (
    <section className="space-y-1.5">
      <h4 className="border-b border-indigo-200 pb-1 text-[9px] font-bold uppercase tracking-wider text-indigo-700">
        {title}
      </h4>

      {children}
    </section>
  );
};

const HeroPreview = () => {
  return (
    <div className="relative mx-auto w-full max-w-2xl">

      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="absolute -inset-5 rounded-full bg-indigo-200/50 blur-3xl"
      />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-indigo-200/60">

        {/* Browser Toolbar */}

        <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-3 sm:px-4">
          <div
            aria-hidden="true"
            className="flex gap-1.5"
          >
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-green-400" />
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500 sm:text-xs">
            <FileText size={13} />
            Resume Editor
          </div>

          <div className="flex items-center gap-1 text-[10px] text-emerald-600">
            <CheckCircle2 size={13} />

            <span className="hidden sm:inline">
              Saved
            </span>
          </div>
        </div>

        {/* Editor Illustration */}

        <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">

          {/* Left Form Panel */}

          <div className="min-w-0 space-y-3 p-2.5 sm:space-y-4 sm:p-4">

            <h3 className="text-xs font-semibold text-slate-900 sm:text-sm">
              Personal Information
            </h3>

            <PreviewField
              label="Full Name"
              value="Alex Morgan"
            />

            <PreviewField
              label="Email Address"
              value="alex@example.com"
            />

            <PreviewField
              label="Professional Title"
              value="Software Developer"
            />

            <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-indigo-700">
                <Sparkles
                  size={13}
                  className="shrink-0"
                />

                Improve with AI
              </div>

              <p className="mt-1.5 hidden text-[9px] leading-relaxed text-indigo-600 sm:block">
                Refine your professional summary
                with intelligent suggestions.
              </p>
            </div>

            <ProgressBar
              label="Completion"
              value={80}
              size="sm"
              className="mt-4"
            />
          </div>

          {/* Right Resume Panel */}

          <div className="min-w-0 bg-slate-100 p-2 sm:p-4">

            <article className="min-h-full space-y-3 bg-white p-2.5 shadow-sm sm:p-4">

              <div className="border-b border-slate-200 pb-3 text-center">
                <h3 className="text-xs font-bold tracking-wide text-slate-900 sm:text-lg">
                  ALEX MORGAN
                </h3>

                <p className="mt-1 text-[9px] font-medium text-indigo-600 sm:text-[10px]">
                  Software Developer
                </p>

                <p className="mt-1 break-all text-[7px] text-slate-500">
                  alex@example.com
                </p>
              </div>

              <ResumeSection title="Summary">
                <p className="text-[8px] leading-relaxed text-slate-600 sm:text-[9px]">
                  Software developer focused on
                  building reliable, scalable and
                  user-friendly web applications.
                </p>
              </ResumeSection>

              <ResumeSection title="Experience">
                <p className="text-[9px] font-semibold text-slate-800">
                  Software Developer
                </p>

                <p className="text-[8px] text-slate-500">
                  Example Technologies
                </p>

                <ul className="list-disc space-y-1 pl-3 text-[8px] leading-relaxed text-slate-600">
                  <li>
                    Developed responsive web interfaces.
                  </li>

                  <li>
                    Built reusable UI components.
                  </li>

                  <li>
                    Collaborated with development teams.
                  </li>
                </ul>
              </ResumeSection>

              <ResumeSection title="Education">
                <p className="text-[9px] font-semibold text-slate-800">
                  Bachelor of Technology
                </p>

                <p className="text-[8px] text-slate-500">
                  Example University
                </p>
              </ResumeSection>

              <ResumeSection title="Technical Skills">
                <p className="text-[8px] leading-relaxed text-slate-600">
                  JavaScript, React, Node.js,
                  Express, MongoDB, Git
                </p>
              </ResumeSection>

            </article>
          </div>
        </div>
      </div>

      <p className="relative mt-4 text-center text-xs text-slate-500">
        Illustrative resume editor preview
      </p>
    </div>
  );
};

export default HeroPreview;