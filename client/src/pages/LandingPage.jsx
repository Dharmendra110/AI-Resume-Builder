// import React from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Check,
} from "lucide-react";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-sky-100 flex justify-center items-center ">
      <div className=" bg-white w-3xl space-y-6 pl-5 pr-5 pb-10 rounded-2xl">
        <div className=" grid justify-center text-center space-y-5 items-center">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900">
            Build a Resume <br />
            <span className="text-blue-600 ">That Gets Read.</span>
          </h1>

          <h1 className="text-lg text-gray-500 leading-relaxed">
            Premium design, AI-powered writing insights, and ATS-optimized
            layouts to help you land your dream job faster.
          </h1>
        </div>
        <div className="flex justify-center sm:flex-row gap-4 pt-4">
          <Link
            to="/homepage"
            className="flex items-center justify-center gap-2 bg-[#0f1b34] text-white px-8 py-4 rounded-2xl font-semibold tracking-wider hover:bg-[#16244a] transition hover:scale-[1.02] shadow-md hover:shadow-lg duration-200"
          >
            START BUILDING
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="flex justify-around  gap-6 pt-6 text-sm text-gray-400 font-medium">
          <span className="flex items-center gap-1.5">
            <Check className="w-4 h-4 text-green-500" /> Free ATS Check
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="w-4 h-4 text-green-500" /> Export PDF A4
          </span>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
