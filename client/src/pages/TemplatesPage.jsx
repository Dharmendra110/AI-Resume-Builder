import { useState, useContext } from "react";
import { useNavigate } from "react-router";
import { TemplateContext } from "../context/TemplateContext";
import { ResumeContext } from "../context/ResumeContext";

const templates = [
  { id: "template1", name: "Classic" },
  { id: "template2", name: "Modern" },
];

const TemplatesPage = () => {
  const [open, setOpen] = useState(false);
  const { setTemplate } = useContext(TemplateContext);
  const { resumeType } = useContext(ResumeContext);
  const navigate = useNavigate();

  const handleSelect = (id) => {
    setTemplate(id);
    setOpen(false); // dropdown band ho jaye
    navigate(`/builderpage?type=${resumeType}`);
  };

  return (
    <div className="relative inline-block text-left">
      {/* Templates button */}
      <button
        onClick={() => setOpen(!open)}
        className="bg-gradient-to-r from-green-400 to-blue-500 text-white px-4 py-2 rounded-xl text-xl"
      >
        Templates
      </button>

      {/* Dropdown menu */}
      {open && (
        <div className="absolute mt-2 w-30 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
          <div className="py-1">
            {templates.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className="flex justify-center w-full px-2 py-2 text-md text-gray-700 font-semibold hover:bg-green-200"
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplatesPage;
