export const SITE_NAME = "ResumeAI";

export const HOME_TITLE = "ResumeAI — AI-Powered Resume Builder";
export const HOME_DESCRIPTION =
  "Create professional resumes with AI writing assistance, modern templates, ATS analysis, real-time previews and PDF export.";

const PAGE_TITLES = Object.freeze({
  "/login": "Sign in",
  "/register": "Create an account",
  "/homepage": "My resumes",
  "/builderpage": "Resume builder",
  "/templates": "Resume templates",
  "/profile": "My profile",
  "/ats": "ATS analyzer",
  "/previewpage": "Resume preview",
});

// Only a real HTTPS deployment origin is accepted. No guessed domain.
export function normalizeSiteOrigin(value) {
  if (!value?.trim()) return null;

  const url = new URL(value.trim());
  if (
    url.protocol !== "https:" ||
    url.username || url.password ||
    url.pathname !== "/" || url.search || url.hash
  ) {
    throw new Error("VITE_SITE_URL must be an HTTPS origin without a path, query or credentials.");
  }

  return url.origin;
}

export function getPageMetadata(pathname, siteOrigin) {
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const home = path === "/";
  const publicHome = home && Boolean(siteOrigin);

  return {
    title: home ? HOME_TITLE : `${Object.hasOwn(PAGE_TITLES, path) ? PAGE_TITLES[path] : "Page not found"} | ${SITE_NAME}`,
    description: home ? HOME_DESCRIPTION : "ResumeAI resume workspace.",
    robots: publicHome ? "index, follow" : "noindex, nofollow",
    canonical: publicHome ? `${siteOrigin}/` : null,
  };
}

export function getWebApplicationData(siteOrigin) {
  if (!siteOrigin) return null;
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: `${siteOrigin}/`,
    description: HOME_DESCRIPTION,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web browser",
  };
}

export function serializeStructuredData(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}
