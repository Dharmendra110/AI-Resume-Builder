import React from "react";
import { NavLink } from "react-router";

const HomePage = () => {

  return (
    <>
        <h1 className="text-2xl m-10">Chouse Resume Type</h1>
      <div className="flex justify-center items-center mt-25 p-1 gap-10 ">
        <NavLink to="/builderpage?type=fresher" className="border bg-[#16244a] text-white w-50 h-50 rounded-2xl flex items-center justify-center flex-col gap-4 ">
           <p className="text-4xl">🎓</p>
          <h2 className="text-2xl">Fresher</h2>
        </NavLink>

      <NavLink to="/builderpage?type=experienced"  className="border bg-[#16244a] text-white w-50 h-50 rounded-2xl flex items-center justify-center flex-col items-center gap-4">
        <p className="text-3xl">💼</p>
        <h2 className="text-2xl">Experienced</h2>
    
      </NavLink>

      </div>

 <h1 className="text-2xl ml-10 mt-20">Recent Resume</h1>

 {/* Card */}
 
    </>
  );
};

export default HomePage;
