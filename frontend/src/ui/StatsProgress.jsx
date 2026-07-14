import { useContext } from "react";
import { ResumeContext } from "../context/ResumeContext";
import calculateScore from "../utils/stats";

const StateProgress = () => {
  const { resumeData } = useContext(ResumeContext);

  const score = calculateScore(resumeData);

  const getStatus = () => {
    if (score < 20)
      return { text: "POOR", color: "text-red-500", bg: "bg-red-500" };
    if (score < 40)
      return { text: "GOOD", color: "text-orange-500 ", bg: "bg-orange-500" };
    if (score < 60)
      return {
        text: "VERY GOOD",
        color: "text-yellow-500 ",
        bg: "bg-yellow-500",
      };
    if (score < 80)
      return { text: "VERY GOOD", color: "text-green-500", bg: "bg-green-500" };
    return { text: "EXCELLENT", color: "text-blue-500", bg: "bg-blue-500" };
  };

  const status = getStatus();

  return (
    <div className="border rounded-2xl p-6 bg-gray-100 max-w-full">
      {/* Top Section */}
      <div className="flex items-start justify-between">
        {/* Left */}
        <div>
          <h3 className="text-xs tracking-widest text-gray-500 font-semibold">
            EDITOR SCORE
          </h3>

          <h1 className={`text-5xl font-bold mt-2 ${status.color}`}>{score}</h1>
        </div>

        {/* Right */}
        <div className="text-right">
          <h3 className="text-xs tracking-widest text-gray-500 font-semibold">
            STATUS
          </h3>

          <h2 className={`text-sm font-semibold mt-2 ${status.color}`}>
            {status.text}
          </h2>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-5 bg-gray-300 h-2 rounded-full mt-6 overflow-hidden">
        <div
          className={`h-full ${status.bg || "bg-green-500"} transition-all duration-500`}
          style={{ width: `${score}%` }}
        ></div>
      </div>
    </div>
  );
};

export default StateProgress;
