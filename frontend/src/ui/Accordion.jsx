import { useState } from "react";
import { FaChevronCircleDown, FaChevronCircleUp } from "react-icons/fa";

const Accordion = ({ title, icon, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleAccordion = () => setIsOpen(!isOpen);
  return (
    <div className="mt-4">
      <div
        onClick={toggleAccordion}
        className="flex items-center justify-between border border-gray-400 p-2 rounded-xl cursor-pointer"
      >
        <div className="flex items-center">
          <div className="w-9 h-9 bg-gray-200 rounded flex items-center justify-center text-xl">
          {icon}
          </div>
          <h2 className="text-xl font-bold pl-2">{title}</h2>
        </div>
        <span className="text-xl"> {isOpen ? <FaChevronCircleDown /> : <FaChevronCircleUp />}</span>
      </div>

      {isOpen && <div className="mt-3">{children}</div>}
    </div>
  );
};

export default Accordion;
