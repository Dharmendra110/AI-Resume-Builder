import {
  getPageMetadata,
  getWebApplicationData,
  serializeStructuredData,
} from "./siteMetadata.js";

function setMeta(doc, attribute, name, value) {
  let element = doc.head.querySelector(`meta[${attribute}="${name}"]`);
  if (value == null) {
    element?.remove();
    return;
  }
  if (!element) {
    element = doc.createElement("meta");
    element.setAttribute(attribute, name);
    doc.head.append(element);
  }
  element.setAttribute("content", value);
}

export function applyPageMetadata(doc, pathname, siteOrigin) {
  const meta = getPageMetadata(pathname, siteOrigin);

  doc.title = meta.title;
  setMeta(doc, "name", "description", meta.description);
  setMeta(doc, "name", "robots", meta.robots);
  setMeta(doc, "property", "og:title", meta.title);
  setMeta(doc, "property", "og:description", meta.description);
  setMeta(doc, "property", "og:url", meta.canonical);
  setMeta(doc, "name", "twitter:title", meta.title);
  setMeta(doc, "name", "twitter:description", meta.description);

  let canonical = doc.head.querySelector('link[rel="canonical"]');
  let structured = doc.getElementById("resume-web-application");

  if (!meta.canonical) {
    canonical?.remove();
    structured?.remove();
    return;
  }

  if (!canonical) {
    canonical = doc.createElement("link");
    canonical.rel = "canonical";
    doc.head.append(canonical);
  }
  canonical.href = meta.canonical;

  if (!structured) {
    structured = doc.createElement("script");
    structured.id = "resume-web-application";
    structured.type = "application/ld+json";
    doc.head.append(structured);
  }
  structured.textContent = serializeStructuredData(getWebApplicationData(siteOrigin));
}
