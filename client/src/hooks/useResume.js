import { useContext } from "react";

import {
  ResumeContext,
} from "../context/resumeContextValue.js";

const useResume = () => {
  const context = useContext(ResumeContext);

  if (!context) {
    throw new Error(
      "useResume must be used within ResumeProvider"
    );
  }

  return context;
};

export default useResume;