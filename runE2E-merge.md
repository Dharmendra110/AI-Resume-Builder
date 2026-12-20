# UPDATE server/src/scripts/runE2E.js — merge, not replacement

Keep your latest IPv4 host, cookies, CSRF, isolated database, secrets, readiness,
process lifecycle, VITE_PERFORMANCE flag, and existing performanceMode logic.

1. Immediately after the existing performanceMode declaration:

```js
const lighthouseMode = process.argv.includes("--lighthouse");
```

2. In commandOptions.env, after VITE_PERFORMANCE, add the following property spread.
   Ensure there is a comma after the preceding property.

```js
...(lighthouseMode ? {
  VITE_SITE_URL: process.env.LIGHTHOUSE_SITE_URL || "",
  VITE_WEB_VITALS: "false",
} : {}),
```

3. In the **second** await run(npmCommand, ...), replace the arguments array,
   not the build command:

```js
["run", lighthouseMode
  ? "lighthouse:ci"
  : performanceMode
    ? "test:performance"
    : "test:e2e"]
```

Do not combine --performance and --lighthouse. Do not start a development or
preview server concurrently; each mode uses ports 18138 and 4173 and dist/.
The test server remains NODE_ENV=test; the frontend remains NODE_ENV=production.
