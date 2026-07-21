import React, { useContext, useState } from "react";
import { HiOutlineLightBulb } from "react-icons/hi2";
import { RxCross2 } from "react-icons/rx";
import { ResumeContext } from "../../context/ResumeContext";
import Accordion from "../../ui/Accordion";

const Skills = () => {
  const { resumeData, setResumeData } = useContext(ResumeContext);
  const [inputs, setInputs] = useState({ technical: "", soft: "", tools: "" });

  const handleKeyDown = (e, type) => {
    const value = inputs[type].trim();
    if (e.key === "Enter" && value !== "") {
      e.preventDefault();

      if (!resumeData.skills[type]?.includes(value)) {
        setResumeData((prev) => ({
          ...prev,
          skills: {
            ...prev.skills,
            [type]: [...(prev.skills[type] || []), value],
          },
        }));
      }
      setInputs((prev) => ({ ...prev, [type]: "" }));
    }
  };

  const removeSkill = (type, skillToRemove) => {
    setResumeData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [type]: prev.skills[type].filter((s) => s !== skillToRemove),
      },
    }));
  };

  return (
    <Accordion title="SKILLS" icon={<HiOutlineLightBulb />}>
      {["technical", "soft", "tools"].map((type) => (
        <div key={type} className="flex flex-col mt-4">
          <label className="font-semibold text-xs text-gray-500 uppercase tracking-wider mb-1">
            {type === "tools" ? "Tools & Technology" : `${type} Skills`} ({resumeData.skills[type]?.length || 0})
          </label>
          <div className="flex flex-wrap items-center border border-gray-300 rounded-xl p-2 bg-white gap-2 focus-within:border-blue-500 transition">
            {resumeData.skills[type]?.map((skill, i) => (
              <span
                key={i}
                className="flex items-center gap-1.5 bg-gray-100 border border-gray-200 px-3 py-1 rounded-full text-sm text-gray-700 font-medium"
              >
                {skill}
                <RxCross2
                  className="cursor-pointer text-red-500 hover:text-red-700 text-xs"
                  onClick={() => removeSkill(type, skill)}
                />
              </span>
            ))}
            <input
              type="text"
              value={inputs[type]}
              onChange={(e) => setInputs((prev) => ({ ...prev, [type]: e.target.value }))}
              onKeyDown={(e) => handleKeyDown(e, type)}
              placeholder="Type skill and press Enter..."
              className="flex-1 outline-none text-sm p-1 min-w-[150px]"
            />
          </div>
        </div>
      ))}
    </Accordion>
  );
};

export default Skills;