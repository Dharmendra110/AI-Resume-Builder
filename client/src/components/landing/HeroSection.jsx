import { useNavigate } from "react-router";

import { useSelector } from "react-redux";
import { selectIsAuthenticated } from "../../features/auth/authSelectors.js";

import {
  ArrowRight,
  CheckCircle2,
  LayoutTemplate,
  Sparkles,
} from "lucide-react";

import Container from "../layout/Container.jsx";
import Button from "../common/Button.jsx";
import HeroPreview from "./HeroPreview.jsx";

const HeroSection = () => {
  const navigate = useNavigate();

  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Existing remaining code
  return (
    <section className="relative isolate overflow-hidden bg-linear-to-b from-indigo-50/70 via-white to-white">
      {/* Background Decoration */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 -z-10 size-96 rounded-full bg-indigo-200/30 blur-xl sm:blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 -z-10 size-96 rounded-full bg-violet-200/30 blur-xl sm:blur-3xl"
      />

      <Container className="py-16 sm:py-24 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-12">
          {/* Hero Content */}

          <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 sm:text-sm">
              <Sparkles size={15} />
              Your AI-powered career companion
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl xl:text-7xl">
              Build a resume that{" "}
              <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                opens doors.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg lg:mx-0">
              Create a professional resume with intelligent writing assistance,
              modern templates and real-time previews. Showcase your skills and
              take the next step in your career.
            </p>

            {/* Call To Action */}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Button
                size="lg"
                className="shadow-lg shadow-indigo-200"
                onClick={() =>
                  navigate(isAuthenticated ? "/homepage" : "/register")
                }
                rightIcon={<ArrowRight size={19} />}
              >
                Build My Resume
              </Button>

              <a
                href="#templates"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-base font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <LayoutTemplate size={19} />
                Explore Templates
              </a>
            </div>

            {/* Feature Highlights */}

            <div className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-3 lg:justify-start">
              {["Easy to use", "Live preview", "PDF export"].map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 sm:text-sm"
                >
                  <CheckCircle2 size={16} className="text-emerald-500" />

                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Resume Illustration */}

          <HeroPreview />
        </div>
      </Container>
    </section>
  );
};

export default HeroSection;
