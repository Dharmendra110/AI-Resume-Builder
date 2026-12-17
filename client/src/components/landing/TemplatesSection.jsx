import {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router";

import {
  ArrowRight,
} from "lucide-react";

import Container from "../layout/Container.jsx";
import SectionTitle from "./SectionTitle.jsx";

import Button from "../common/Button.jsx";

import TemplateThumbnail from "../templates/gallery/TemplateThumbnail.jsx";

import {
  TEMPLATES,
} from "../../constants/templates.js";

import {
  createSampleResume,
} from "../../utils/sampleResume.js";

import {
  createTemplatePreviewData,
} from "../../utils/templateUtils.js";

import {
  setPendingTemplate,
} from "../../services/templateSelection.js";

const TemplatesSection = () => {
  const navigate = useNavigate();

  const [sampleResume] = useState(
    () => createSampleResume("fresher")
  );

  const handleSelect = (templateId) => {
    try {
      setPendingTemplate(templateId);

      navigate(
        "/homepage#create-resume"
      );

    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <section
      id="templates"
      className="scroll-mt-24 bg-slate-50 py-16 sm:py-24"
    >
      <Container>

        <SectionTitle
          eyebrow="Professional Templates"
          title="A resume design for every career"
          description="Explore six professional layouts built around clear, readable and well-organized resume content."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {TEMPLATES.map((template) => {
            const previewResume =
              createTemplatePreviewData(
                sampleResume,
                template.id,
                {
                  useDefaultColor: true,
                }
              );

            return (
              <article
                key={template.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-xl"
              >

                <TemplateThumbnail
                  resume={previewResume}
                  templateId={template.id}
                />

                <div className="flex flex-1 flex-col p-5">

                  <h3 className="text-lg font-semibold text-slate-900">
                    {template.name}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">
                    {template.description}
                  </p>

                  <Button
                    variant="outline"
                    fullWidth
                    className="mt-5"
                    rightIcon={
                      <ArrowRight size={16} />
                    }
                    onClick={() =>
                      handleSelect(template.id)
                    }
                  >
                    Use Template
                  </Button>

                </div>

              </article>
            );
          })}

        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          Previews use fictional sample information.
        </p>

        <div className="mt-10 flex justify-center">

          <Button
            size="lg"
            rightIcon={
              <ArrowRight size={18} />
            }
            onClick={() => navigate("/templates")}
          >
            Explore All Templates
          </Button>

        </div>

      </Container>
    </section>
  );
};

export default TemplatesSection;