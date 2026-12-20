import {
  getPageMetadata,
  getWebApplicationData,
  normalizeSiteOrigin,
  serializeStructuredData,
} from "../src/seo/siteMetadata.js";

export function createSeoAssets(siteOrigin) {
  const origin = normalizeSiteOrigin(siteOrigin);
  const escapeXml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

  // Crawlers must be able to read noindex. Auth still protects all account data.
  return {
    robots: `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ""}`,
    sitemap: origin ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${escapeXml(origin)}/</loc></url>\n</urlset>\n` : null,
  };
}

export function seoAssetsPlugin(siteUrl) {
  const origin = normalizeSiteOrigin(siteUrl);
  const { robots, sitemap } = createSeoAssets(siteUrl);
  const meta = getPageMetadata("/", origin);

  return {
    name: "resume-seo-assets",

    transformIndexHtml(html) {
      // index.html deliberately ships with the safe noindex default.
      const tags = [];
      if (meta.canonical) {
        tags.push(
          { tag: "link", attrs: { rel: "canonical", href: meta.canonical }, injectTo: "head" },
          { tag: "meta", attrs: { property: "og:url", content: meta.canonical }, injectTo: "head" },
          {
            tag: "script",
            attrs: { id: "resume-web-application", type: "application/ld+json" },
            children: serializeStructuredData(getWebApplicationData(origin)),
            injectTo: "head",
          },
        );
      }
      return {
        html: html.replace('name="robots" content="noindex, nofollow"', `name="robots" content="${meta.robots}"`),
        tags,
      };
    },

    generateBundle() {
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });
      if (sitemap) {
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap });
      }
    },
  };
}
