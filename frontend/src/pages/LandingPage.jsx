import React from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

const LandingPage = () => {
  return (
    <div className=" text-center">
      <h1 className="font-extrabold text-8xl">Build a Resume</h1>
      <h1 className=" font-extrabold text-gray-400  text-8xl">
        That Gets Read.
      </h1>
      <h4 className="text-gray-500 text-2xl font-base max-w-2xl mt-4 mx-auto">
        Premium design, AI-powered insights, and ATS-optimized layouts to you
        land your dream job faster.
      </h4>

      <Link
        to="/homepage"
        className="flex items-center gap-2 bg-[#0f1b34] text-white px-8 py-4 rounded-2xl font-semibold tracking-widest hover:bg-[#16244a] transition mt-7 mx-auto w-fit"
      >
        START BUILDING
        <ArrowRight className="w-5 h-5" />
      </Link>
    </div>
  );
};

export default LandingPage;