import React, { useContext, useState } from "react";
import { FaRegUser } from "react-icons/fa6";
import { ResumeContext } from "../../context/ResumeContext";
import { validateField } from "../../utils/validation";
import Accordion from "../../ui/Accordion";

const PersonalInfo = () => {
  const { resumeData, setResumeData } = useContext(ResumeContext);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;

    setResumeData((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [name]: value,
      },
    }));

    const error = validateField(name, value);
    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  return (
    <Accordion title="PERSONAL INFO" icon={<FaRegUser />}>
      <form className="grid grid-cols-2 gap-5" onSubmit={(e) => e.preventDefault()}>
        <div className="flex flex-col mt-4">
          <label className="font-semibold text-md  text-gray-500 mb-1">FULL NAME</label>
          <input
            type="text"
            name="fullName"
            value={resumeData.personalInfo.fullName}
            onChange={handleChange}
            placeholder="John Doe"
            className="border border-gray-300 rounded-xl p-2.5 text-base outline-blue-500"
          />
          {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
        </div>

        <div className="flex flex-col mt-4">
          <label className="font-semibold text-md text-gray-500 mb-1">EMAIL</label>
          <input
            type="email"
            name="email"
            value={resumeData.personalInfo.email}
            onChange={handleChange}
            placeholder="dharmendra@example.com"
            className="border border-gray-300 rounded-xl p-2.5 text-base outline-blue-500"
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>

        <div className="flex flex-col mt-2">
          <label className="font-semibold text-md text-gray-500 mb-1">PHONE</label>
          <input
            type="tel"
            name="phone"
            value={resumeData.personalInfo.phone}
            onChange={handleChange}
            placeholder="9876543210"
            className="border border-gray-300 rounded-xl p-2.5 text-base outline-blue-500"
          />
          {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
        </div>

        <div className="flex flex-col mt-2">
          <label className="font-semibold text-md text-gray-500 mb-1">LOCATION</label>
          <input
            type="text"
            name="location"
            value={resumeData.personalInfo.location}
            onChange={handleChange}
            placeholder="Chhattisgarh, India"
            className="border border-gray-300 rounded-xl p-2.5 text-base outline-blue-500"
          />
        </div>

        <div className="flex flex-col mt-2">
          <label className="font-semibold text-md text-gray-500 mb-1">GITHUB URL</label>
          <input
            type="text"
            name="githubURL"
            value={resumeData.personalInfo.githubURL}
            onChange={handleChange}
            placeholder="github.com/dharmendra"
            className="border border-gray-300 rounded-xl p-2.5 text-base outline-blue-500"
          />
          {errors.githubURL && <p className="text-red-500 text-sm mt-1">{errors.githubURL}</p>}
        </div>

        <div className="flex flex-col mt-2">
          <label className="font-semibold text-md text-gray-500 mb-1">LINKEDIN URL</label>
          <input
            type="text"
            name="linkedinURL"
            value={resumeData.personalInfo.linkedinURL}
            onChange={handleChange}
            placeholder="linkedin.com/in/dharmendra"
            className="border border-gray-300 rounded-xl p-2.5 text-base outline-blue-500"
          />
          {errors.linkedinURL && <p className="text-red-500 text-sm mt-1">{errors.linkedinURL}</p>}
        </div>
      </form>

      <div className="mt-4 flex flex-col">
        <div className="flex justify-between items-center mb-1">
          <label className="font-semibold text-md text-gray-500">PROFESSIONAL SUMMARY</label>
          <span className="text-md font-mono text-yellow-500">
            {resumeData.personalInfo.summary?.length || 0}/600
          </span>
        </div>
        <textarea
          name="summary"
          value={resumeData.personalInfo.summary}
          maxLength={600}
          onChange={handleChange}
          placeholder="Write a short summary about your professional journey..."
          className="w-full h-24 border border-gray-300 rounded-xl p-2.5 text-base outline-blue-500 bg-sky-50/30 resize-y"
        />
        {errors.summary && <p className="text-red-500 text-xs mt-1">{errors.summary}</p>}
      </div>
    </Accordion>
  );
};

export default PersonalInfo;