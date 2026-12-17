export const STORAGE_KEYS = {
  RESUME_DRAFT: "ai-resume-builder:draft:v1",
  LEGACY_RESUME: "recentResume",
};

// Read data
export const getStorage = (key, fallback = null) => {
  try {
    const data = localStorage.getItem(key);

    return data ? JSON.parse(data) : fallback;
  } catch (error) {
    console.error("Storage read failed:", error);

    return fallback;
  }
};

// Save data
export const setStorage = (key, value) => {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(value)
    );

    return true;
  } catch (error) {
    console.error("Storage write failed:", error);

    return false;
  }
};

// Remove data
export const removeStorage = (key) => {
  try {
    localStorage.removeItem(key);

    return true;
  } catch (error) {
    console.error("Storage remove failed:", error);

    return false;
  }
};