import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";

import HeroSection from "../components/landing/HeroSection.jsx";

import FeaturesSection from "../components/landing/FeaturesSection.jsx";

import TemplatesSection from "../components/landing/TemplatesSection.jsx";

import HowItWorks from "../components/landing/HowItWorks.jsx";

import FAQSection from "../components/landing/FAQSection.jsx";

import CTASection from "../components/landing/CTASection.jsx";

const LandingPage = () => {
  return (
    <div className="min-h-dvh bg-white">
      <a
        href="#main-content"
        className="sr-only z-60 rounded-lg bg-indigo-600 px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1}>
        <HeroSection />

        <FeaturesSection />

        <TemplatesSection />

        <HowItWorks />

        <FAQSection />

        <CTASection />
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
