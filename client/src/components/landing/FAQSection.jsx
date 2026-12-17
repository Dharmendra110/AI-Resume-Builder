import { useState } from "react";

import Container from "../layout/Container.jsx";
import SectionTitle from "./SectionTitle.jsx";

import Accordion from "../common/Accordion.jsx";

import {
  FAQ_ITEMS,
} from "../../constants/landingContent.js";

const FAQSection = () => {
  const [openId, setOpenId] = useState(
    FAQ_ITEMS[0]?.id ?? null
  );

  return (
    <section
      id="faq"
      className="scroll-mt-24 bg-slate-50 py-16 sm:py-24"
    >
      <Container>

        <SectionTitle
          eyebrow="Frequently Asked Questions"
          title="Have questions? We have answers."
          description="Learn more about creating and improving your resume with ResumeAI."
        />

        <div className="mx-auto max-w-3xl space-y-3">

          {FAQ_ITEMS.map((item) => (
            <Accordion
              key={item.id}
              title={item.question}
              open={openId === item.id}
              onOpenChange={(isOpen) =>
                setOpenId(
                  isOpen ? item.id : null
                )
              }
              className="shadow-sm"
              contentClassName="px-5 pb-5"
            >

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {item.answer}
              </p>

            </Accordion>
          ))}

        </div>
      </Container>
    </section>
  );
};

export default FAQSection;