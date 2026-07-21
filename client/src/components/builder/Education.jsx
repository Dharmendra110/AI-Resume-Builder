import React, { useContext, useState } from "react";
import { ResumeContext } from "../../context/ResumeContext";
import { IoBookOutline } from "react-icons/io5";
import { RiDeleteBin6Line } from "react-icons/ri";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { validateField } from "../../utils/validation";
import { getDatePickerProps } from "../../utils/date.util";
import Accordion from "../../ui/Accordion";

const Education = () => {
  const { resumeData, setResumeData } = useContext(ResumeContext);
  const [errors, setErrors] = useState({});

  const addEducation = () => {
    if (resumeData.education.length >= 3) {
      alert("You can add up to 3 education details.");
      return;
    }
    setResumeData((prev) => ({
      ...prev,
      education: [...prev.education, { school: "", degree: "", percentage: "", startDate: null, endDate: null }],
    }));
  };

  const deleteEducation = (index) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const updatedEducation = [...resumeData.education];
    updatedEducation[index] = { ...updatedEducation[index], [name]: value };

    setResumeData((prev) => ({ ...prev, education: updatedEducation }));

    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [`${name}-${index}`]: error }));
  };

  const handleDateChange = (index, field, date) => {
    const updatedEducation = [...resumeData.education];
    updatedEducation[index] = { ...updatedEducation[index], [field]: date };
    setResumeData((prev) => ({ ...prev, education: updatedEducation }));
  };

  return (
    <Accordion title="EDUCATION" icon={<IoBookOutline />}>
      {resumeData.education.map((edu, index) => (
        <div key={index} className="bg-sky-50/50 border border-gray-200 rounded-2xl mt-4 p-5 relative">
          <button 
            type="button" 
            onClick={() => deleteEducation(index)}
            className="absolute top-4 right-4 text-red-500 hover:text-red-700 transition"
          >
            <RiDeleteBin6Line className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="font-semibold text-md text-gray-500 mb-1">SCHOOL / COLLEGE</label>
              <input
                type="text"
                name="school"
                value={edu.school}
                onChange={(e) => handleChange(index, e)}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base"
              />
              {errors[`school-${index}`] && <p className="text-red-500 text-sm mt-1">{errors[`school-${index}`]}</p>}
            </div>

            <div className="flex flex-col">
              <label className="font-semibold text-md text-gray-500 mb-1">DEGREE / FIELD</label>
              <input
                type="text"
                name="degree"
                value={edu.degree}
                onChange={(e) => handleChange(index, e)}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base"
              />
              {errors[`degree-${index}`] && <p className="text-red-500 text-sm mt-1">{errors[`degree-${index}`]}</p>}
            </div>

            <div className="flex flex-col">
              <label className="font-semibold text-ms text-gray-500 mb-1">START DATE</label>
              <DatePicker
                {...getDatePickerProps(edu.startDate, (val) => handleDateChange(index, "startDate", val))}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base w-full"
              />
            </div>

            <div className="flex flex-col">
              <label className="font-semibold text-ms text-gray-500 mb-1">END DATE</label>
              <DatePicker
                {...getDatePickerProps(edu.endDate, (val) => handleDateChange(index, "endDate", val))}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base w-full"
              />
            </div>

            <div className="flex flex-col col-span-2">
              <label className="font-semibold text-md text-gray-500 mb-1">CGPA / PERCENTAGE</label>
              <input
                type="text"
                name="percentage"
                value={edu.percentage}
                placeholder="e.g. 9.2 or 88%"
                onChange={(e) => handleChange(index, e)}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base"
              />
              {errors[`percentage-${index}`] && <p className="text-red-500 text-sm mt-1">{errors[`percentage-${index}`]}</p>}
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addEducation}
        className="w-full border-2 border-dashed border-gray-500 text-lg text-yellow-500 p-3 rounded-xl mt-4 font-semibold hover:bg-yellow-100 transition"
      >
        + ADD EDUCATION
      </button>
    </Accordion>
  );
};

export default Education;