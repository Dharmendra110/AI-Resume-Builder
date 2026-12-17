import {
  calculateResumeProgress,
} from "./resumeProgress.js";

export function getCompletion(resume) {
  const score = Number(
    calculateResumeProgress(resume)
  );

  if (!Number.isFinite(score)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(0, Math.round(score))
  );
}

export function getDashboardStats(resumes) {
  const completed = resumes.filter(
    (resume) => getCompletion(resume) === 100
  ).length;

  return {
    total: resumes.length,

    completed,

    inProgress:
      resumes.length - completed,
  };
}

export function filterResumes(
  resumes,
  {
    search = "",
    filter = "all",
    sort = "latest",
  } = {}
) {
  const query = search.trim().toLowerCase();

  const filtered = resumes.filter(
    (resume) => {
      const title =
        resume.title?.toLowerCase() ?? "";

      const name =
        resume.personalInfo?.fullName
          ?.toLowerCase() ?? "";

      const matchesSearch =
        title.includes(query) ||
        name.includes(query);

      const matchesType =
        filter === "all" ||
        resume.resumeType === filter;

      return matchesSearch && matchesType;
    }
  );

  return filtered.sort((a, b) => {
    switch (sort) {
      case "oldest":
        return (
          new Date(a.updatedAt) -
          new Date(b.updatedAt)
        );

      case "az":
        return (a.title ?? "").localeCompare(
          b.title ?? ""
        );

      case "za":
        return (b.title ?? "").localeCompare(
          a.title ?? ""
        );

      case "latest":
      default:
        return (
          new Date(b.updatedAt) -
          new Date(a.updatedAt)
        );
    }
  });
}

export function formatResumeDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  ).format(date);
}