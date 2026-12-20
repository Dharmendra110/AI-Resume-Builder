# UPDATE hosting configuration (only for your actual host)

SPA route metadata updates on navigation, but direct protected URLs can initially
return the same HTML as the landing page. Use X-Robots-Tag on private routes
at the CDN or host to prevent relying solely on JavaScript rendering.
This is search indexing policy, not access control. Preserve authentication.

## Vercel
Merge these entries into the existing "headers" array of your vercel.json
(at the configured Vercel root). Keep existing rewrites, CSP and API routing.
Do not overwrite existing configuration.

```json
[
  { "source": "/login", "headers": [{"key":"X-Robots-Tag","value":"noindex, nofollow"}] },
  { "source": "/register", "headers": [{"key":"X-Robots-Tag","value":"noindex, nofollow"}] },
  { "source": "/homepage", "headers": [{"key":"X-Robots-Tag","value":"noindex, nofollow"}] },
  { "source": "/builderpage", "headers": [{"key":"X-Robots-Tag","value":"noindex, nofollow"}] },
  { "source": "/previewpage", "headers": [{"key":"X-Robots-Tag","value":"noindex, nofollow"}] },
  { "source": "/templates", "headers": [{"key":"X-Robots-Tag","value":"noindex, nofollow"}] },
  { "source": "/profile", "headers": [{"key":"X-Robots-Tag","value":"noindex, nofollow"}] },
  { "source": "/ats", "headers": [{"key":"X-Robots-Tag","value":"noindex, nofollow"}] }
]
```

Verify trailing-slash redirect behavior, unknown paths and deployment-specific
preview indexing policy. For staging use noindex for the entire site.

## Docker / Nginx (original nginx.conf)

Add this map before the server block in an http-context include:

```nginx
map $request_uri $resume_robots {
    ~^/(\?.*)?$ "";
    default "noindex, nofollow";
}
```

In the existing exact location = /index.html block, preserve Cache-Control
and append the following line:

```nginx
add_header X-Robots-Tag $resume_robots always;
```

This applies to internal SPA rewrites using original request_uri.
A zero-length value suppresses this header on the root. Preserve the existing
API proxy, cookies, asset caching and any existing security headers.
Validate nginx -t before deployment.

## Public build
Set VITE_SITE_URL to actual deployed HTTPS frontend origin and rebuild.
Verify:
- / returns index, follow + canonical pointing to actual deployment.
- /robots.txt returns plain robots text.
- /sitemap.xml returns XML listing only root.
- Private routes have noindex HTTP header and do not expose private data.
- Search engine tools verify rendered page; SPA metadata does not guarantee
  indexing or social rich previews. No unverified rating, price or OG image is used.
