import { Fragment } from "react";
import { useSelector } from "react-redux";
import { selectAuthUserId } from "../features/auth/authSelectors.js";
import { selectResumeEpoch } from "../features/resumes/resumeScope.js";

// Retain account-keyed route cleanup without allocating a placeholder draft
// around every page. BuilderPage owns the actual editor provider.
export default function AccountResumeProvider({ children }) {
  const userId = useSelector(selectAuthUserId);
  const epoch = useSelector(selectResumeEpoch);

  return (
    <Fragment key={JSON.stringify([userId, epoch])}>
      {children}
    </Fragment>
  );
}
