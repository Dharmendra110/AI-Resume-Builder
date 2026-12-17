import {
  Files,
  FilePenLine,
  CircleCheck,
} from "lucide-react";

import StatCard from "./StatCard.jsx";
import AIQuotaCard from "../ai/AIQuotaCard.jsx";

import {
  getDashboardStats,
} from "../../utils/dashboardUtils.js";

const DashboardStats = ({ resumes }) => {
  const stats = getDashboardStats(resumes);

  return (
    <section
      aria-label="Resume statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatCard
        title="Total Resumes"
        value={stats.total}
        description="All saved resumes"
        icon={Files}
        color="indigo"
      />

      <StatCard
        title="In Progress"
        value={stats.inProgress}
        description="Resumes to complete"
        icon={FilePenLine}
        color="amber"
      />

      <StatCard
        title="Completed"
        value={stats.completed}
        description="Content checklist completed"
        icon={CircleCheck}
        color="emerald"
      />

      <AIQuotaCard />
    </section>
  );
};

export default DashboardStats;