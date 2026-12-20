import RenderProfile from "../../performance/RenderProfile.jsx";
import { memo } from "react";
import { ArrowLeft, ArrowRight, Eye } from "lucide-react";

import Button from "../../common/Button.jsx";

// All Resume Forms

import PersonalInfoForm from "../forms/PersonalInfoForm.jsx";
import SummaryForm from "../forms/SummaryForm.jsx";
import EducationForm from "../forms/EducationForm.jsx";
import ExperienceForm from "../forms/ExperienceForm.jsx";
import ProjectsForm from "../forms/ProjectsForm.jsx";
import SkillsForm from "../forms/SkillsForm.jsx";
import CertificationsForm from "../forms/CertificationsForm.jsx";
import AchievementsForm from "../forms/AchievementsForm.jsx";
import LanguagesForm from "../forms/LanguagesForm.jsx";

const SECTION_COMPONENTS = {
  personalInfo: PersonalInfoForm,
  summary: SummaryForm,
  education: EducationForm,
  experience: ExperienceForm,
  projects: ProjectsForm,
  skills: SkillsForm,
  certifications: CertificationsForm,
  achievements: AchievementsForm,
  languages: LanguagesForm,
};

const BuilderFormPanel = ({ navigation, onPreview }) => {
  const {
    activeSection,
    activeIndex,
    sections,
    isFirstSection,
    isLastSection,
    previousSection,
    nextSection,
  } = navigation;

  if (!activeSection) return null;

  const Form = SECTION_COMPONENTS[activeSection.id];

  const Icon = activeSection.icon;

  return (
    <RenderProfile name="form-panel">
      <section className="flex h-full min-h-0 min-w-0 flex-col bg-white">
        {/* Header */}

        <header className="shrink-0 border-b border-slate-100 px-4 py-3 sm:px-5 sm:py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Section {activeIndex + 1} of {sections.length}
          </p>

          <div className="mt-3 flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon size={22} />
            </div>

            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {activeSection.label}
            </h1>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {activeSection.description}
          </p>
        </header>

        {/* Scrollable Form Content */}

        <div
          key={activeSection.id}
          className="builder-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5"
        >
          <div className="@container mx-auto w-full min-w-0 max-w-3xl">
            {Form && <Form />}
          </div>
        </div>

        {/* Form Navigation */}

        <footer className="shrink-0 border-t border-slate-200 bg-white p-3 sm:p-4">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
            <Button
              variant="outline"
              disabled={isFirstSection}
              onClick={previousSection}
              leftIcon={<ArrowLeft size={16} />}
            >
              Previous
            </Button>

            {isLastSection ? (
              <Button onClick={onPreview} rightIcon={<Eye size={16} />}>
                Preview
              </Button>
            ) : (
              <Button
                onClick={nextSection}
                rightIcon={<ArrowRight size={16} />}
              >
                Next
              </Button>
            )}
          </div>
        </footer>
      </section>
    </RenderProfile>
  );
};

export default memo(BuilderFormPanel);
