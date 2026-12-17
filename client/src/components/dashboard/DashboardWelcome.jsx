import {
  Sparkles,
  ArrowRight,
} from "lucide-react";

const DashboardWelcome = () => {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-700 p-6 text-white sm:p-9">

      <div
        aria-hidden="true"
        className="absolute -right-16 -top-24 -z-10 size-80 rounded-full border-40 border-white/10"
      />

      <div
        aria-hidden="true"
        className="absolute -bottom-40 right-24 -z-10 size-80 rounded-full bg-white/5"
      />

      <div className="max-w-2xl">

        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">

          <Sparkles size={14} />

          Your Career Workspace

        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Build your next opportunity.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-indigo-100 sm:text-base">
          Create, improve and manage your
          professional resumes from one
          simple workspace.
        </p>

        <a
          href="#create-resume"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
        >
          Create New Resume

          <ArrowRight size={17} />
        </a>

      </div>
    </section>
  );
};

export default DashboardWelcome;