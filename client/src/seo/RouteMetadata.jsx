import { useEffect } from "react";
import { useLocation } from "react-router";
import { applyPageMetadata } from "./applyPageMetadata.js";
import { normalizeSiteOrigin } from "./siteMetadata.js";

const origin = normalizeSiteOrigin(import.meta.env.VITE_SITE_URL);

export default function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    applyPageMetadata(document, pathname, origin);
  }, [pathname]);

  return null;
}
