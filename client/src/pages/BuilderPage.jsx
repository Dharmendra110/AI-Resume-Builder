import React, { useContext, useEffect } from "react";
import PersonalInfo from "../components/builder/PersonalInfo";
import Education from "../components/builder/Education";
import Projects from "../components/builder/Projects";
import Skills from "../components/builder/Skills";
import Experience from "../components/builder/Experience";
import { useSearchParams } from "react-router";
import Navbar from "../components/builder/Navbar";
import Preview from "../components/builder/Preview";
import StateProgress from "../ui/StatsProgress";
import { ResumeContext } from "../context/ResumeContext";

const BuilderPage = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");
  const { setResumeType } = useContext(ResumeContext);

  useEffect(() => {
    if (type) setResumeType(type);
  }, [type, setResumeType]);

  return (
    <>
      <nav className="fixed top-0 left-0 w-full bg-white shadow-md z-50 ">
        <Navbar />
      </nav>

      <div className="flex gap-6 p-5 h-screen pt-30">
        <div className="w-1/2 overflow-y-auto pr-3">
          <StateProgress />
          <PersonalInfo />
          <Education />
          {type === "experienced" && <Experience />}
          <Projects />
          <Skills />
        </div>

        <div className="w-1/2 bg-gray-100 rounded-xl p-3 overflow-y-auto">
          <Preview />
        </div>
      </div>
    </>
  );
};

export default BuilderPage;
