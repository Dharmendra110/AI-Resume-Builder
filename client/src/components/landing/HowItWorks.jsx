import Container from "../layout/Container.jsx";
import SectionTitle from "./SectionTitle.jsx";

import {
  HOW_IT_WORKS,
} from "../../constants/landingContent.js";

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 bg-white py-16 sm:py-24"
    >
      <Container>

        <SectionTitle
          eyebrow="Simple Process"
          title="Your resume in four simple steps"
          description="From choosing a design to exporting your resume, everything is designed to keep the process simple."
        />

        <div className="relative">

          {/* Desktop Connector */}

          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-9 hidden border-t-2 border-dashed border-indigo-200 lg:block"
          />

          <div className="relative grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">

            {HOW_IT_WORKS.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.id}
                  className="flex flex-col items-center text-center"
                >

                  <div className="relative mb-6 flex size-18 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600 ring-8 ring-white">

                    <Icon
                      size={30}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />

                    <span className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {step.id}
                    </span>

                  </div>

                  <h3 className="text-lg font-semibold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
                    {step.description}
                  </p>

                </article>
              );
            })}

          </div>
        </div>
      </Container>
    </section>
  );
};

export default HowItWorks;