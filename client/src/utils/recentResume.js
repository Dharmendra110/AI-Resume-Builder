const STORAGE_KEY = "recentResume";

export const saveRecentResume = (resumeData, resumeType) => {
  const payload = {
    resumeData,
    resumeType,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
};

export const getRecentResume = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const hasResumeContent = (resumeData) => {
  const { fullName, email, summary } = resumeData?.personalInfo ?? {};
  return Boolean(
    fullName?.trim() || email?.trim() || summary?.trim()
  );
};

export const formatUpdatedAt = (isoDate) => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};
