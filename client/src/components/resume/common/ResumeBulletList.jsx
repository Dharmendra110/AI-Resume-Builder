import {
  formatResumeBullets,
} from "../../../utils/resumeFormatting.js";

const ResumeBulletList = ({
  description,
}) => {
  const points =
    formatResumeBullets(description);

  if (!points.length) {
    return null;
  }

  return (
    <ul className="resume-bullet-list">

      {points.map((point, index) => (
        <li key={index}>
          {point}
        </li>
      ))}

    </ul>
  );
};

export default ResumeBulletList;