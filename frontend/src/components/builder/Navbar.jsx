import React from "react";
import { Link } from "react-router";

const Navbar = () => {
  return (
    <div className="flex justify-center gap-[60%] items-center p-5 shadow-sm">
      <div className="flex justify-center items-center gap-20">
      <h1 className="text-3xl font-bold text-blue-600"><Link to={'/homepage'}>ResumeAI</Link></h1>
      </div>

      <Link className="bg-gradient-to-r from-green-400 to-blue-500 text-white px-4 py-2 rounded-xl text-xl" to="/templates">Templates</Link>
    </div>
  );
};

export default Navbar;