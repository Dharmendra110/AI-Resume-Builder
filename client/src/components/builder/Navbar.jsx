import React, { useContext } from "react";
import { Link } from "react-router";
import Button from "../../ui/Button";
import { defaultResumeData, ResumeContext } from "../../context/ResumeContext/";
import { dummyData } from "../../utils/dummyData";
import TemplatesPage from "../../pages/TemplatesPage";

const Navbar = () => {
  const { setResumeData, resumeType } = useContext(ResumeContext);
  

  // Dummy Data
  const handleFillDummyData = () => {
    if (resumeType === "fresher") {
      setResumeData({
        ...dummyData,
        experience: [],
      });
    } else {
      setResumeData(dummyData);
    }
  };

  // Reset
  const handleReset = () => {
    setResumeData(defaultResumeData);
  };
  return (
    <div className="flex justify-between items-center  px-15 py-5 shadow-sm bg-purple-900 ">
      <div className="flex justify-center items-center gap-20">
        <h1 className="text-3xl font-bold text-white">
          <Link to={"/homepage"}>ResumeAI</Link>
        </h1>
      </div>

    

      {/* <Link
        className="bg-gradient-to-r from-green-400 to-blue-500 text-white px-4 py-2 rounded-xl text-xl"
        to="/templates"
      >
        Templates
      </Link> */}
      <TemplatesPage/>

      <div className="flex gap-4">
        <Button
          onClick={handleFillDummyData}
          className="bg-green-500 text-white hover:bg-green-600 cursor-pointer"
        >
          Fill Demo
        </Button>

        <Button
          onClick={handleReset}
          className="bg-green-500 hover:bg-green-600 "
        >
          Reset
        </Button>
      </div>
    </div>
  );
};

export default Navbar;
