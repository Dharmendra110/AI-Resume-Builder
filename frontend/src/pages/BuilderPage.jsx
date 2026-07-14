import React from "react";
import PersonalInfo from "../components/builder/PersonalInfo";
import Education from "../components/builder/Education";
import Projects from "../components/builder/Projects";
import Skills from "../components/builder/Skills";
import Experience from "../components/builder/Experience";
import { useSearchParams } from "react-router";
import Navbar from "../components/builder/Navbar";
import PreviewPage from "./PreviewPage";
import StateProgress from "../ui/StatsProgress";
const BuilderPage = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");

  return (
    <>
      <Navbar />
      <div className="flex gap-6 p-5 h-screen">
        <div className="w-1/2 overflow-y-auto pr-3">
          <StateProgress />
          <PersonalInfo />
          <Education />
          {type === "experienced" && <Experience />}
          <Projects />
          <Skills />
        </div>

        <div className="w-1/2 bg-gray-100 rounded-xl p-3 overflow-y-auto">
          <PreviewPage />
        </div>
      </div>
    </>
  );
};

export default BuilderPage;
