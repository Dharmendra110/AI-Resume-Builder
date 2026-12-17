import DashboardLayout from "../components/layout/DashboardLayout.jsx";

import DashboardWelcome from "../components/dashboard/DashboardWelcome.jsx";

import RemoteResumeLibrary from "../components/dashboard/RemoteResumeLibrary.jsx";

import { getPendingTemplate } from "../services/templateSelection.js";

const DashboardPage = () => {
  const pendingTemplate = getPendingTemplate();

  return (
    <DashboardLayout>
      <DashboardWelcome />

      <RemoteResumeLibrary initialTemplate={pendingTemplate} />
    </DashboardLayout>
  );
};

export default DashboardPage;
