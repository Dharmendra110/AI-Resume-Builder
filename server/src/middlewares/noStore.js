export function noStore(_req, res, next) {
  // This Express service serves APIs only, not the fingerprinted Vite assets.
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("CDN-Cache-Control", "no-store");
  res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  next();
}
