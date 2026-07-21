import React, { useContext, useState } from "react";
import { ResumeContext } from "../../context/ResumeContext";
import { FaUserTie } from "react-icons/fa6";
import { RiDeleteBin6Line } from "react-icons/ri";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { validateField } from "../../utils/validation";
import { getDatePickerProps } from "../../utils/date.util";
import Accordion from "../../ui/Accordion";

const Experience = () => {
  const { resumeData, setResumeData } = useContext(ResumeContext);
  const [errors, setErrors] = useState({});

  const addExperience = () => {
    if (resumeData.experience.length >= 3) {
      alert("You can add up to 3 work experiences.");
      return;
    }

    setResumeData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          company: "",
          designation: "",
          isCurrentCompany: false,
          startDate: null,
          endDate: null,
          desc: "",
        },
      ],
    }));
  };

  const deleteExperience = (index) => {
    setResumeData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const updatedExperience = [...resumeData.experience];
    updatedExperience[index] = { ...updatedExperience[index], [name]: value };

    setResumeData((prev) => ({ ...prev, experience: updatedExperience }));

    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [`${name}-${index}`]: error }));
  };

  const handleDateChange = (index, field, value) => {
    const updated = [...resumeData.experience];
    updated[index][field] = value;

    if (field === "isCurrentCompany" && value === true) {
      updated[index].endDate = null;
    }

    setResumeData((prev) => ({ ...prev, experience: updated }));
  };

  return (
    <Accordion title="WORK EXPERIENCE" icon={<FaUserTie />}>
      {resumeData.experience?.map((exp, index) => (
        <div key={index} className="bg-sky-50/50 border border-gray-200 rounded-2xl mt-4 p-5 relative">
          <button
            type="button"
            onClick={() => deleteExperience(index)}
            className="absolute top-4 right-4 text-red-500 hover:text-red-700 transition"
          >
            <RiDeleteBin6Line className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="font-semibold text-md text-gray-500 mb-1">COMPANY NAME</label>
              <input
                type="text"
                name="company"
                value={exp.company}
                onChange={(e) => handleChange(index, e)}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base"
              />
              {errors[`company-${index}`] && <p className="text-red-500 text-sm mt-1">{errors[`company-${index}`]}</p>}
            </div>

            <div className="flex flex-col">
              <label className="font-semibold text-ms text-gray-500 mb-1">JOB ROLE / DESIGNATION</label>
              <input
                type="text"
                name="designation"
                value={exp.designation}
                onChange={(e) => handleChange(index, e)}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base"
              />
              {errors[`designation-${index}`] && <p className="text-red-500 text-sm mt-1">{errors[`designation-${index}`]}</p>}
            </div>

            <div className="flex flex-col">
              <label className="font-semibold text-ms text-gray-500 mb-1">START DATE</label>
              <DatePicker
                {...getDatePickerProps(exp.startDate, (val) => handleDateChange(index, "startDate", val))}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base w-full"
              />
            </div>

            <div className="flex flex-col">
              <label className="font-semibold text-ms text-gray-500 mb-1">END DATE</label>
              {!exp.isCurrentCompany ? (
                <DatePicker
                  {...getDatePickerProps(exp.endDate, (val) => handleDateChange(index, "endDate", val))}
                  className="border border-gray-300 rounded-xl p-2 bg-white text-base w-full"
                />
              ) : (
                <div className="border border-transparent p-2 text-green-600 font-semibold text-md">Present</div>
              )}
              <label className="mt-2 flex items-center gap-2 text-sm text-orange-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={exp.isCurrentCompany || false}
                  onChange={(e) => handleDateChange(index, "isCurrentCompany", e.target.checked)}
                  className="rounded text-blue-600"
                />
                Currently Working Here
              </label>
            </div>
          </div>

          <div className="flex flex-col mt-4">
            <div className="flex justify-between items-center mb-1">
              <label className="font-semibold text-md text-gray-500">DESCRIPTION (Bullet Points Suggested)</label>
              <span className="text-md font-mono text-yellow-500">{exp.desc?.length || 0}/500</span>
            </div>
            <textarea
              name="desc"
              value={exp.desc}
              maxLength={500}
              onChange={(e) => handleChange(index, e)}
              placeholder="Describe your core impact, achievements, and tech stack used..."
              className="border border-gray-300 rounded-xl p-2 bg-white text-base h-20 resize-y outline-blue-500"
            />
            {errors[`desc-${index}`] && <p className="text-red-500 text-sm mt-1">{errors[`desc-${index}`]}</p>}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addExperience}
        className="w-full text-lg border-2 border-dashed border-gray-500 text-yellow-500 p-3 rounded-xl mt-4 font-semibold hover:bg-yellow-100 transition"
      >
        + ADD EXPERIENCE
      </button>
    </Accordion>
  );
};

export default Experience;