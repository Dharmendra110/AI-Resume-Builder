import Container from "../layout/Container.jsx";
import SectionTitle from "./SectionTitle.jsx";
import FeatureCard from "./FeatureCard.jsx";

import {
  LANDING_FEATURES,
} from "../../constants/landingContent.js";

const FeaturesSection = () => {
  return (
    <section
      id="features"
      className="scroll-mt-24 bg-white py-16 sm:py-24"
    >
      <Container>

        <SectionTitle
          eyebrow="Powerful Features"
          title="Everything you need to stand out"
          description="Create, improve and present your professional experience with simple and intelligent resume-building tools."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">

          {LANDING_FEATURES.map(
            (feature) => (
              <FeatureCard
                key={feature.id}
                feature={feature}
              />
            )
          )}

        </div>
      </Container>
    </section>
  );
};

export default FeaturesSection;