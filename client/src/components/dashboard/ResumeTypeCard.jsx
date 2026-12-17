import {
  ArrowRight,
} from "lucide-react";

import Button from "../common/Button.jsx";

import cn from "../../utils/cn.js";

const ResumeTypeCard = ({
  option,
  onCreate,
}) => {
  const Icon = option.icon;

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md">

      <div
        className={cn(
          "mb-5 flex size-14 items-center justify-center rounded-2xl",

          option.color === "violet"
            ? "bg-violet-50 text-violet-600"
            : "bg-indigo-50 text-indigo-600"
        )}
      >
        <Icon size={29} />
      </div>

      <h3 className="text-xl font-semibold text-slate-900">
        {option.title}
      </h3>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-500">
        {option.description}
      </p>

      <Button
        fullWidth
        className="mt-6"
        rightIcon={
          <ArrowRight size={17} />
        }
        onClick={() => onCreate(option)}
      >
        Create Resume
      </Button>

    </article>
  );
};

export default ResumeTypeCard;