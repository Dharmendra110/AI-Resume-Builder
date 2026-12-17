import ResumeTypeCard from "./ResumeTypeCard.jsx";

import {
  RESUME_TYPE_OPTIONS,
} from "../../constants/dashboard.js";

const CreateResumeSection = ({
  onCreate,
}) => {
  return (
    <section
      id="create-resume"
      className="scroll-mt-28"
    >
      <div className="mb-5">

        <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Create a New Resume
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Choose the career stage that
          best describes you.
        </p>

      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

        {RESUME_TYPE_OPTIONS.map(
          (option) => (
            <ResumeTypeCard
              key={option.id}
              option={option}
              onCreate={onCreate}
            />
          )
        )}

      </div>
    </section>
  );
};

export default CreateResumeSection;