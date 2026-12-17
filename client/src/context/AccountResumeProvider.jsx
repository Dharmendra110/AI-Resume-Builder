import ResumeProvider from "./ResumeContext.jsx";

import TemplateProvider from "./TemplateContext.jsx";

import useAuth from "../hooks/useAuth.js";

const AccountResumeProvider = ({ children }) => {
  const { user } = useAuth();

  return (
    <ResumeProvider key={user?.id ?? "guest"} persistence="cloud">
      <TemplateProvider>{children}</TemplateProvider>
    </ResumeProvider>
  );
};

export default AccountResumeProvider;
