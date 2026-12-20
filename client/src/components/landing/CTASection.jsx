import { useNavigate } from "react-router";

import { useSelector } from "react-redux";
import { selectIsAuthenticated } from "../../features/auth/authSelectors.js";

import { ArrowRight, Sparkles } from "lucide-react";

import Container from "../layout/Container.jsx";
import Button from "../common/Button.jsx";

const CTASection = () => {
  const navigate = useNavigate();

  const isAuthenticated = useSelector(selectIsAuthenticated);

  return (
    <section className="bg-white py-16 sm:py-24">
      <Container>
        <div className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-700 px-5 py-14 text-center shadow-xl shadow-indigo-200/50 sm:px-12 sm:py-20">
          {/* Decorations */}

          <div
            aria-hidden="true"
            className="absolute -left-24 -top-24 -z-10 size-72 rounded-full border-40 border-white/10"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-32 -right-20 -z-10 size-96 rounded-full border-50 border-white/10"
          />

          <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl bg-white/15 text-white">
            <Sparkles size={28} aria-hidden="true" />
          </div>

          <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Your next opportunity starts here.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-indigo-100 sm:text-lg">
            Turn your skills, education and experience into a professional
            resume. Take the next step toward your career goals today.
          </p>

          <Button
            size="lg"
            className="mt-8 bg-white text-indigo-700 shadow-lg hover:bg-indigo-50 focus-visible:outline-white"
            rightIcon={<ArrowRight size={19} />}
            onClick={() =>
              navigate(isAuthenticated ? "/homepage" : "/register")
            }
          >
            Create My Resume
          </Button>
        </div>
      </Container>
    </section>
  );
};

export default CTASection;
