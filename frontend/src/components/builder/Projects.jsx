import React, { useState, useContext } from "react";
import { ResumeContext } from "../../context/ResumeContext";
import { RiDeleteBin6Line } from "react-icons/ri";
import { GoProjectSymlink } from "react-icons/go";
import { FiGithub } from "react-icons/fi";
import { GoLink } from "react-icons/go";
import { RxCross2 } from "react-icons/rx";
import { validateField } from "../../utils/validation";
import Accordion from "../../ui/Accordion";

const Projects = () => {
  const { resumeData, setResumeData } = useContext(ResumeContext);
  const [errors, setErrors] = useState({});
  const [techInputs, setTechInputs] = useState({});

  const handleTechKeyDown = (e, index) => {
    const input = techInputs[index] || "";

    if (e.key === "Enter" && input.trim() !== "") {
      e.preventDefault();
      const newTech = input.trim();

      if (!resumeData.projects[index].technologies?.includes(newTech)) {
        const updatedProjects = [...resumeData.projects];
        updatedProjects[index].technologies = [
          ...(updatedProjects[index].technologies || []),
          newTech,
        ];

        setResumeData((prev) => ({ ...prev, projects: updatedProjects }));
      }
      setTechInputs((prev) => ({ ...prev, [index]: "" }));
    }
  };

  const removeTech = (index, techToRemove) => {
    const updatedProjects = [...resumeData.projects];
    updatedProjects[index].technologies = updatedProjects[index].technologies.filter(
      (tech) => tech !== techToRemove
    );

    setResumeData((prev) => ({ ...prev, projects: updatedProjects }));
  };

  const addProject = () => {
    if (resumeData.projects.length >= 5) {
      alert("You can add up to 5 projects.");
      return;
    }

    setResumeData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { title: "", technologies: [], githubURL: "", deployLink: "", desc: "" },
      ],
    }));
  };

  const deleteProject = (index) => {
    setResumeData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  };

  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const updatedProjects = [...resumeData.projects];
    updatedProjects[index] = { ...updatedProjects[index], [name]: value };

    setResumeData((prev) => ({ ...prev, projects: updatedProjects }));

    const errorMessage = validateField(name, value);
    setErrors((prev) => ({ ...prev, [`${name}-${index}`]: errorMessage }));
  };

  return (
    <Accordion title="PROJECTS" icon={<GoProjectSymlink />}>
      {resumeData.projects?.map((project, index) => (
        <div key={index} className="bg-sky-50/50 border border-gray-200 rounded-2xl mt-4 p-5 relative">
          <button
            type="button"
            onClick={() => deleteProject(index)}
            className="absolute top-4 right-4 text-red-500 hover:text-red-700 transition"
          >
            <RiDeleteBin6Line className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col col-span-2">
              <label className="font-semibold text-xs text-gray-500 mb-1">PROJECT TITLE</label>
              <input
                type="text"
                name="title"
                value={project.title}
                onChange={(e) => handleChange(index, e)}
                className="border border-gray-300 rounded-xl p-2 bg-white text-base"
              />
              {errors[`title-${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`title-${index}`]}</p>}
            </div>

            <div className="flex flex-col">
              <label className="font-semibold text-xs text-gray-500 mb-1">GITHUB URL</label>
              <div className="relative flex items-center">
                <FiGithub className="absolute left-3 text-gray-400 text-lg" />
                <input
                  type="text"
                  name="githubURL"
                  value={project.githubURL}
                  onChange={(e) => handleChange(index, e)}
                  placeholder="https://github.com/..."
                  className="w-full border border-gray-300 rounded-xl p-2 pl-9 bg-white text-base"
                />
              </div>
              {errors[`githubURL-${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`githubURL-${index}`]}</p>}
            </div>

            <div className="flex flex-col">
              <label className="font-semibold text-xs text-gray-500 mb-1">DEPLOYED / LIVE LINK</label>
              <div className="relative flex items-center">
                <GoLink className="absolute left-3 text-gray-400 text-lg" />
                <input
                  type="text"
                  name="deployLink"
                  value={project.deployLink}
                  onChange={(e) => handleChange(index, e)}
                  placeholder="https://myproject.com"
                  className="w-full border border-gray-300 rounded-xl p-2 pl-9 bg-white text-base"
                />
              </div>
              {errors[`deployLink-${index}`] && <p className="text-red-500 text-xs mt-1">{errors[`deployLink-${index}`]}</p>}
            </div>
          </div>

          <div className="flex flex-col mt-4">
            <label className="font-semibold text-xs text-gray-500 mb-1">TECH STACK</label>
            <div className="flex flex-wrap items-center border border-gray-300 rounded-xl p-2 bg-white gap-2">
              {project.technologies?.map((tech, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1 bg-gray-100 border px-2.5 py-0.5 rounded-full text-sm font-medium text-gray-700"
                >
                  {tech}
                  <RxCross2
                    className="cursor-pointer text-red-500 text-xs hover:text-red-700"
                    onClick={() => removeTech(index, tech)}
                  />
                </span>
              ))}
              <input
                type="text"
                value={techInputs[index] || ""}
                onChange={(e) => setTechInputs((prev) => ({ ...prev, [index]: e.target.value }))}
                onKeyDown={(e) => handleTechKeyDown(e, index)}
                placeholder="Type tech and hit Enter..."
                className="flex-1 outline-none text-sm p-1 min-w-[120px]"
              />
            </div>
          </div>

          <div className="flex flex-col mt-4">
            <div className="flex justify-between items-center mb-1">
              <label className="font-semibold text-xs text-gray-500">PROJECT DESCRIPTION</label>
              <span className="text-xs font-mono text-gray-400">{project.desc?.length || 0}/200</span>
            </div>
            <textarea
              name="desc"
              value={project.desc}
              maxLength={200}
              onChange={(e) => handleChange(index, e)}
              placeholder="Explain features, challenges solved, and role architectural patterns..."
              className="border border-gray-300 rounded-xl p-2 bg-white text-base h-20 resize-none outline-blue-500"
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addProject}
        className="w-full border-2 border-dashed border-gray-300 text-gray-500 p-3 rounded-xl mt-4 font-semibold hover:bg-gray-50 transition"
      >
        + ADD PROJECT
      </button>
    </Accordion>
  );
};

export default Projects;