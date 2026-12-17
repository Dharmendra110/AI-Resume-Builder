import {
  joinText,
} from "../../../utils/resumeFormatting.js";

const ResumeMeta = ({
  values = [],
  separator = " · ",
  className = "",
}) => {
  const text = joinText(
    values,
    separator
  );

  if (!text) return null;

  return (
    <p className={`resume-meta ${className}`}>
      {text}
    </p>
  );
};

export default ResumeMeta;