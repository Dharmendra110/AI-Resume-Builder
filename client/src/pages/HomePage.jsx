import React, { useContext } from "react";
import { NavLink } from "react-router";
import { ResumeContext, defaultResumeData } from "../context/ResumeContext";
import {
  formatUpdatedAt,
  getRecentResume,
  hasResumeContent,
} from "../utils/recentResume";
import calculateScore from "../utils/stats";
import {
  ArrowRight,
  GraduationCap,
  Briefcase,
  FileText,
  Clock,
  CheckCircle,
} from "lucide-react";
import Navbar from "../components/builder/Navbar";

const HomePage = () => {
  const { resumeData, resumeType, setResumeData } = useContext(ResumeContext);
  const recent = getRecentResume();
  const showRecentCard = hasResumeContent(resumeData);
  const completionScore = showRecentCard ? calculateScore(resumeData) : 0;

  return (
    <div className="min-h-screen bg-sky-50 flex flex-col">
      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 flex flex-col justify-center">
        {/* Hero Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-blue-600 mt-4">
            Choose Resume Type
          </h1>
        </div>

        {/* Pathway Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full mx-auto">
          {/* Fresher Card */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center  space-y-6">
            <div className="h-20 w-20 rounded-2xl bg-blue-100 flex items-center  text-blue-600 mb-6">
              <h1 className="text-6xl ">🎓</h1>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Fresher / Graduate
            </h2>

            <NavLink
              to="/builderpage?type=fresher"
              onClick={() => setResumeData(defaultResumeData)}
              className="mt-8 w-full bg-[#16244a] hover:bg-[#20315f] text-white py-3.5 px-6 rounded-2xl font-semibold flex items-center justify-center gap-2 transition duration-200 shadow-sm animate-none"
            >
              Start Fresher Resume
              <ArrowRight className="w-4 h-4" />
            </NavLink>
          </div>

          {/* Experienced Card */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center space-y-6">
            <div className="h-20 w-20 rounded-2xl bg-blue-100  text-blue-600 mb-6">
              <h1 className="text-6xl">💼</h1>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Experienced Professional
            </h2>

            <NavLink
              to="/builderpage?type=experienced"
              onClick={() => setResumeData(defaultResumeData)}
              className="mt-8 w-full bg-[#16244a] hover:bg-[#20315f] text-white py-3.5 px-6 rounded-2xl font-semibold flex items-center justify-center gap-2 transition duration-200 shadow-sm animate-none"
            >
              Start Professional Resume
              <ArrowRight className="w-4 h-4" />
            </NavLink>
          </div>
        </div>

        {/* Dashboard Workspace / Recent Resumes */}
        <div className="max-w-4xl w-full mx-auto mt-16 pt-10 border-t border-gray-200">
          <div className="flex items-center gap-2.5 mb-6">
            <FileText className="w-6 h-6 text-gray-400" />
            <h2 className="text-xl font-bold text-gray-900">
              Your Recent Workspace
            </h2>
          </div>

          {showRecentCard ? (
            <div className="max-w-xl">
              <NavLink
                to={`/builderpage?type=${resumeType}`}
                className="group block rounded-3xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:border-gray-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#16244a] text-xl font-bold text-white shadow-sm">
                      {resumeData.personalInfo.fullName
                        ? resumeData.personalInfo.fullName
                            .charAt(0)
                            .toUpperCase()
                        : "R"}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition">
                        {resumeData.personalInfo.fullName || "Untitled Resume"}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {resumeData.personalInfo.email || "No email added"}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 capitalize">
                    {resumeType}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-6">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="text-gray-400 font-medium">
                      Completeness Score
                    </span>
                    <span className="text-emerald-600 font-semibold">
                      {completionScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-green-500 transition-all duration-500"
                      style={{ width: `${completionScore}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>
                      Last updated {formatUpdatedAt(recent?.updatedAt)}
                    </span>
                  </div>
                  <span className="font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    Continue Editing →
                  </span>
                </div>
              </NavLink>
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-gray-50/50 p-10 text-center max-w-xl">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400 mb-4">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900">
                No active draft found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Choose a Fresher or Experienced template path above to start
                your draft.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default HomePage;
