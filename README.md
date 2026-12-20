# ResumeAI — AI Resume Builder

A full-stack MERN application for building professional, ATS-friendly resumes. ResumeAI combines a responsive resume editor, six customizable templates, live A4 previews, cloud synchronization, AI-powered writing assistance, job-description matching, and text-based PDF export and analysis.

Built with React, Redux Toolkit, Express, MongoDB, Google Gemini and Ollama.

[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js)](https://nodejs.org/)
[![Redux Toolkit](https://img.shields.io/badge/Redux-Toolkit-764ABC?logo=redux)](https://redux-toolkit.js.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)

**Repository:** [Dharmendra110/AI-Resume-Builder](https://github.com/Dharmendra110/AI-Resume-Builder)

## Live Application

- Frontend: https://ai-resume-builder-dharm-dev.vercel.app/

- Backend API: https://ai-resume-builder-mfny.onrender.com/

- API Health: https://ai-resume-builder-mfny.onrender.com/api/v1/health

- Database: MongoDB Atlas

- AI Providers: Google Gemini and Ollama Cloud

- Repository: https://github.com/Dharmendra110/AI-Resume-Builder

## Application Screenshots

### Landing Page

![Landing Page](docs/screenshots/landing-page.png)

### Resume Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Resume Builder

![Resume Builder](docs/screenshots/resume-builder.png)

### AI Workspace

![AI Workspace](docs/screenshots/ai-workspace.png)

### ATS Analyzer

![ATS Analyzer](docs/screenshots/ats-analyzer.png)

### External PDF Analyzer

![External PDF Analyzer](docs/screenshots/external-pdf-analyzer.png)

## Table of contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [AI engine](#ai-engine)
- [ATS and PDF analysis](#ats-and-pdf-analysis)
- [API reference](#api-reference)
- [Database](#database)
- [Testing and quality](#testing-and-quality)
- [Performance](#performance)
- [Docker](#docker)
- [Deployment](#deployment)
- [Security and privacy](#security-and-privacy)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Author](#author)
- [License](#license)

## Features

| Area               | Capabilities                                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Authentication     | Registration, login, logout, profile, HTTP-only JWT cookies, refresh-token rotation and cross-tab session coordination |
| Resume dashboard   | Create, rename, edit, duplicate, delete, favorite, search and filter resumes; paginated cloud library                  |
| Resume editor      | Nine editable sections, dynamic rows, validation, ordering, visibility, fresher/experienced section orders             |
| Templates          | Classic, Modern, Minimal, Developer, Fresher and Executive                                                             |
| Customization      | Typography, theme colors, spacing, page margins and section ordering                                                   |
| Preview and export | Live A4 preview, zoom, automatic pagination, content splitting and printable text-based PDFs                           |
| AI workspace       | Summary, experience and project bullets, skills, text improvement and job-specific tailoring suggestions               |
| AI review          | Compare suggestions, individually approve changes, preserve user-provided facts and track usage quotas                 |
| ATS analyzer       | Deterministic scoring, keyword aliases, job-description matching, missing keywords, score history and comparisons      |
| External PDF       | Browser-side PDF text extraction and temporary analysis of uploaded text-based resumes                                 |
| Synchronization    | Local resume import, debounced cloud autosave, account-scoped caches and optimistic concurrency                        |
| Quality            | Unit tests, isolated database integration tests, Playwright, PDF checks, Lighthouse and performance regression gates   |

### Resume sections

Personal information, professional summary, skills, work experience, education, projects, certifications, achievements and languages. Default section ordering depends on the selected resume type and can be customized.

## Technology stack

| Layer             | Technologies                                                                            |
| ----------------- | --------------------------------------------------------------------------------------- |
| Frontend          | React 19, JavaScript (ES modules), Vite 7, Tailwind CSS 4, React Router 7, Lucide React |
| State and network | Redux Toolkit, React Redux, RTK Query, secure fetch client                              |
| Backend           | Node.js 24+, Express 5, Zod, Helmet, CORS, bcrypt, jsonwebtoken                         |
| Database          | MongoDB, Mongoose 9, mongodb-memory-server for isolated tests                           |
| AI                | Google `@google/genai`, Gemini multiple-model fallback, Ollama Local and Cloud          |
| PDF               | react-to-print, PDF.js (pdfjs-dist), Poppler verification tools                         |
| Performance       | React Profiler, Web Vitals, pagination scheduler, Lighthouse CI                         |
| Testing           | Node.js test runner, Supertest, Playwright, ESLint                                      |
| Deployment        | Docker, Nginx, Docker Compose, GitHub Actions; planned MongoDB Atlas, Render and Vercel |

## Architecture

```mermaid
flowchart TD
    U[User] --> UI[React application]
    UI --> S[Redux Toolkit editor state]
    S --> P[Resume renderer and A4 pagination]
    P --> PDF[Print or save PDF]
    UI --> R[RTK Query and secure API client]
    R --> API[Express REST API]
    API --> AUTH[Authentication and validation]
    AUTH --> DB[(MongoDB)]
    AUTH --> ATS[Deterministic ATS engine]
    AUTH --> AI[AI service and quotas]
    AI --> G[Gemini models]
    G -->|Fallback when necessary| O[Configured Ollama models]
    UI --> EXT[PDF.js text extraction]
    EXT --> API
```

The browser owns interactive editor state, while MongoDB stores account-specific cloud resumes. AI requests use a separate provider orchestration layer; the ATS engine can operate without an AI provider.

## Project structure

```text
Ai-Resume-Builder/
├── .github/workflows/       # CI and Lighthouse workflows
├── client/
│   ├── src/
│   │   ├── app/             # Redux store and API infrastructure
│   │   ├── components/      # UI, editor, templates, AI and ATS
│   │   ├── constants/       # Resume defaults and section definitions
│   │   ├── context/         # Compatibility and account-scoped providers
│   │   ├── features/        # Redux slices, selectors and endpoints
│   │   ├── hooks/           # Editor, session, autosave and pagination
│   │   ├── pages/           # Route-level screens
│   │   ├── performance/     # Profiling and web vitals
│   │   ├── routes/          # Routing and route protection
│   │   ├── seo/             # Page metadata
│   │   ├── services/        # Secure API and session services
│   │   ├── styles/
│   │   └── utils/
│   ├── e2e/                 # Browser regression tests
│   ├── benchmarks/          # Browser performance scenarios
│   ├── tests/               # Frontend unit and integration tests
│   ├── scripts/             # Bundle and SEO tooling
│   ├── .env.example
│   ├── Dockerfile
│   ├── vercel.json
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/          # Environment and database configuration
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/          # Mongoose schemas
│   │   ├── performance/     # Runtime and AI metrics
│   │   ├── prompts/         # Structured AI prompts
│   │   ├── routes/
│   │   ├── services/        # Auth, resumes, AI and ATS logic
│   │   ├── validators/
│   │   ├── scripts/         # Indexes and isolated benchmarks
│   │   ├── seeds/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── scripts/                 # Cross-project quality and smoke checks
├── compose.yaml
├── package.json
└── README.md
```

## Getting started

### Prerequisites

- Node.js 24 or newer and npm.
- Git.
- MongoDB running locally, or a dedicated development database on MongoDB Atlas.
- A Gemini API key and/or Ollama installation or cloud credentials, only if enabling AI.
- For browser tests: Playwright Chromium and Poppler's `pdfinfo` and `pdftotext` commands on PATH.

### 1. Clone and install

Run from a terminal. Existing contributors can skip cloning.

```bash
git clone https://github.com/Dharmendra110/AI-Resume-Builder.git
cd AI-Resume-Builder
npm ci
npm ci --prefix client
npm ci --prefix server
```

### 2. Configure local environments

Create `server/.env` and `client/.env` with the minimal values in the next section. Use the actual environment schema as the source of truth; do not copy production example values or leave numeric settings empty.

Generate two independent JWT secrets. Execute this command twice and use different outputs:

```bash
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

### 3. Start the application

Start MongoDB first. In two separate terminals, from the repository root:

```bash
# Terminal 1
npm --prefix server run dev
```

```bash
# Terminal 2
npm --prefix client run dev
```

| Service      | Local URL                           |
| ------------ | ----------------------------------- |
| Frontend     | http://localhost:5173               |
| Backend      | http://localhost:8138               |
| API base     | http://localhost:8138/api/v1        |
| API health   | http://localhost:8138/api/v1/health |
| DB readiness | http://localhost:8138/api/v1/ready  |

Use the same hostname (localhost or 127.0.0.1) consistently across browser URLs, API settings and CORS. Register an account, create a resume, fill sections, choose a template, review the live preview, analyze ATS compatibility and export a PDF.

## Environment variables

### Backend — server/.env

Minimal **local HTTP development** configuration:

```dotenv
NODE_ENV=development
PORT=8138
MONGODB_URI=mongodb://127.0.0.1:27017/ai-resume-builder
CLIENT_ORIGINS=http://localhost:5173
TRUST_PROXY_HOPS=0
JWT_ACCESS_SECRET=REPLACE_WITH_FIRST_GENERATED_SECRET
JWT_REFRESH_SECRET=REPLACE_WITH_SECOND_GENERATED_SECRET
JWT_ACCESS_TTL_SECONDS=900
JWT_REFRESH_TTL_SECONDS=604800
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
AI_ENABLED=false
```

Replace both secret placeholders before starting. The schema requires at least 64 characters and different secrets. AI is disabled initially so authentication, editor, PDF and deterministic ATS features can be tested independently.

| Variable                                        | Description                                                                       |
| ----------------------------------------------- | --------------------------------------------------------------------------------- |
| NODE_ENV, PORT                                  | Runtime mode and HTTP port                                                        |
| MONGODB_URI                                     | Private MongoDB connection string                                                 |
| MONGO_MAX_POOL_SIZE, MONGO_MIN_POOL_SIZE        | Database connection pool limits                                                   |
| MONGO_MAX_IDLE_MS, MONGO_WAIT_QUEUE_MS          | Database connection timing settings                                               |
| CLIENT_ORIGINS                                  | Comma-separated exact trusted frontend origins, without paths or trailing slashes |
| TRUST_PROXY_HOPS                                | Verified reverse proxy hop count                                                  |
| JWT_ACCESS_SECRET, JWT_REFRESH_SECRET           | Independent private signing secrets                                               |
| JWT_ACCESS_TTL_SECONDS, JWT_REFRESH_TTL_SECONDS | Access and refresh lifetimes in seconds                                           |
| COOKIE_SECURE, COOKIE_SAME_SITE                 | Cookie transport and SameSite policy                                              |
| RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX            | General API request limits                                                        |
| AUTH_RATE_LIMIT_MAX, REFRESH_RATE_LIMIT_MAX     | Auth and refresh limits                                                           |
| AI_RATE_LIMIT_MAX, ATS_RATE_LIMIT_MAX           | Feature-specific request limits                                                   |
| SHUTDOWN_TIMEOUT_MS                             | Graceful shutdown deadline                                                        |

Optional settings have code-defined defaults. See `server/src/config/env.js` and `server/src/config/poolOptions.js` for current validation and constraints.

### Frontend — client/.env

```dotenv
VITE_API_URL=http://localhost:8138
VITE_SITE_URL=
VITE_PERFORMANCE=false
VITE_WEB_VITALS=false
```

- `VITE_API_URL` is the backend origin (or configured same-origin proxy prefix). Do not append `/api/v1`; the API client appends it.
- `VITE_SITE_URL` is the real HTTPS frontend origin in production. Leave empty for local development.
- Performance instrumentation is optional.
- All `VITE_*` variables are public build-time configuration; never put API keys, JWT secrets or database credentials in them.
- Rebuild after changing production frontend configuration.

## AI engine

AI is optional. The provider order contains only Gemini and Ollama. Example for a hosted backend:

```dotenv
AI_ENABLED=true
AI_PROVIDER_ORDER=gemini,ollama-cloud
GEMINI_API_KEY=REPLACE_WITH_PRIVATE_GEMINI_KEY
GEMINI_MODELS=REPLACE_WITH_ACCESSIBLE_MODEL_ID_1,REPLACE_WITH_ACCESSIBLE_MODEL_ID_2
OLLAMA_API_KEY=REPLACE_WITH_PRIVATE_OLLAMA_KEY
OLLAMA_CLOUD_MODELS=REPLACE_WITH_ACCESSIBLE_CLOUD_MODEL_ID
AI_MAX_ATTEMPTS=5
AI_TIMEOUT_MS=60000
AI_ATTEMPT_TIMEOUT_MS=15000
AI_MIN_ATTEMPT_MS=2000
AI_RETRIES_PER_MODEL=1
AI_MAX_CONCURRENT=3
AI_MAX_QUEUE=10
AI_DAILY_USER_LIMIT=20
```

Replace model placeholders with actual model identifiers available to your account. Model availability, pricing, quotas and free tiers are provider-dependent; no particular model or free quota is guaranteed.

For local development with Ollama, use `AI_PROVIDER_ORDER=gemini,ollama-local`, `OLLAMA_LOCAL_URL=http://127.0.0.1:11434` and `OLLAMA_LOCAL_MODELS` containing installed model names. For a single provider, configure only that provider in the order. The hosted backend cannot reach Ollama running on your own laptop through its loopback address.

The orchestration layer supports model discovery, model-level and provider fallback, cooldowns, circuit breakers, bounded retries, time budgets, request cancellation, concurrency limits, structured output validation and per-user usage quotas. `AI_MAX_ATTEMPTS` must cover the number of configured models, while the total time budget may still limit actual attempts.

AI suggestions are proposals, not verified claims. Review and approve them before applying them to a resume.

## ATS and PDF analysis

### Saved resumes

The ATS analyzer uses deterministic checks for resume completeness, recognized keywords, job-description matching and formatting-related criteria. Users can inspect matched/missing keywords and compare saved analyses.

### External PDF

Select a text-based PDF and optionally paste a job description. PDF.js extracts text in the browser; extracted text and the job description are sent to the authenticated API for temporary analysis. The original file is not sent to the API. External document analysis does not require Gemini or Ollama.

Current PDF input limits: 5 MB, 10 pages, 40,000 extracted characters. Password-protected and scanned PDFs without readable text are not supported; OCR is not included.

The external PDF score estimates text compatibility and recognized job-keyword match. It is not directly comparable with the richer saved-resume score, nor does either score guarantee a particular employer's ATS result.

### Export

Choose a template, wait for pagination to finish and use the export button to open the browser print dialog. Select Save as PDF. The renderer targets physical A4 pages (210 × 297 mm), with multi-page content flow and consistent margins. Disable the browser's own print headers and footers if shown.

## API reference

All routes below are relative to `/api/v1`. Private routes use cookie-based authentication. For unsafe browser requests, send the configured trusted Origin and `X-CSRF-Token: resume-app` header; JSON requests use `Content-Type: application/json`.

| Method             | Route                  | Description                    |
| ------------------ | ---------------------- | ------------------------------ |
| GET                | /health                | Public liveness                |
| GET                | /ready                 | Public database readiness      |
| POST               | /auth/register         | Create account                 |
| POST               | /auth/login            | Sign in                        |
| POST               | /auth/refresh          | Rotate/refresh session         |
| POST               | /auth/logout           | Sign out                       |
| GET                | /auth/me               | Current user                   |
| PATCH              | /auth/profile          | Update profile                 |
| GET, POST          | /resumes               | List/create resumes            |
| GET, PATCH, DELETE | /resumes/:id           | Read/update/delete resume      |
| POST               | /resumes/import        | Import local resumes           |
| POST               | /resumes/:id/duplicate | Duplicate resume               |
| PATCH              | /resumes/:id/favorite  | Update favorite state          |
| GET                | /templates             | Authenticated template catalog |
| POST               | /ai/tasks              | Structured AI task             |
| POST               | /ai/analyze            | AI resume analysis             |
| POST               | /ai/improve-text       | Improve text                   |
| GET                | /ai/quota              | AI usage quota                 |
| GET                | /ai/providers          | Provider information           |
| GET                | /ai/models, /ai/health | Admin diagnostics              |
| POST               | /ats/analyze           | Analyze saved resume           |
| POST               | /ats/analyze-document  | Analyze external PDF text      |
| GET                | /ats/history           | Analysis history               |
| GET                | /ats/compare           | Compare analyses               |
| GET, DELETE        | /ats/:id               | Read/delete analysis           |
| GET                | /metrics/runtime       | Admin-only runtime metrics     |

Request bodies, query parameters, revision checks and field limits are defined by the corresponding server validators. See `server/src/routes/` and `server/src/validators/`.

## Database

| Model       | Responsibility                                 |
| ----------- | ---------------------------------------------- |
| User        | Account, credentials and profile               |
| Session     | Refresh-token/session lifecycle                |
| Resume      | Account-owned resume content and customization |
| AIHistory   | AI request history                             |
| AIQuota     | Usage accounting                               |
| ATSAnalysis | Saved ATS results                              |

Cloud resume queries are owner-scoped. Revision-based optimistic concurrency prevents stale edits from silently replacing a newer version. Indexes, field projections, lean reads and atomic updates support predictable API performance.

The current template catalog is server-defined in `server/src/constants/templateCatalog.js`, not a separate MongoDB collection. Template choices and customization are stored on resume documents.

Create configured indexes against the intended database:

```bash
npm --prefix server run db:indexes
```

The optional development seed command requires a dedicated non-production database and a private `SEED_USER_PASSWORD` of at least 12 characters. It is disabled in production.

```bash
npm --prefix server run db:seed
```

## Testing and quality

All commands in this section are run from the repository root unless stated otherwise.

### Static checks and unit/integration tests

```bash
npm run audit:imports
npm run quality
npm --prefix client run lint
npm --prefix client test
npm --prefix server run lint
npm --prefix server run test:all
npm run test:gates
```

### End-to-end tests

Install Chromium:

```bash
cd client
npx playwright install chromium
cd ..
```

Install Poppler separately and verify `pdfinfo -v` and `pdftotext -v`. On Linux CI, the workflow uses poppler-utils and Playwright's browser dependencies.

```bash
npm --prefix server run test:e2e:isolated
npm run quality:full
```

The isolated runner starts a temporary MongoDB instance, isolated backend and production frontend build, disables live AI calls and runs the browser tests. It requires ports 18138 and 4173 to be free. Do not run these tests against production user data. The first run may need to download the MongoDB test binary.

Reports:

```bash
cd client
npx playwright show-report
cd ..
```

### PDF verification

```bash
node scripts/verify-pdf.mjs "/path/to/resume.pdf" "Expected Candidate Name"
```

The verification tool checks A4 dimensions across pages and extractable text using Poppler.

### Focused test commands

| Directory | npm script                                                          |
| --------- | ------------------------------------------------------------------- |
| client    | test:redux, test:render-counts, test:pagination, test:autosave      |
| server    | test:auth, test:db, test:validation, test:security                  |
| server    | test:ai, test:ai-fallback, test:ai-db, test:ai-review, test:prompts |
| server    | test:ats, test:ats-db, test:backend-performance, test:production    |

## Performance

- Fine-grained Redux selectors and normalized dynamic editor rows reduce unnecessary rendering.
- Debounced autosave, request coordination and RTK Query account-scoped caching reduce redundant network traffic.
- Pagination scheduling, font readiness and measurement reuse keep the preview and print pipeline responsive.
- Route/lazy component loading and budget checks constrain production bundles.
- MongoDB connection pooling, indexes, lean reads and stable pagination support backend efficiency.
- Private API responses use no-store; immutable template catalog serialization and selective compression avoid caching account data.
- Browser performance measurements, API timing and admin-only runtime diagnostics support regressions and troubleshooting.

### Benchmarks and performance gates

```bash
npm --prefix server run benchmark:isolated
npm --prefix server run benchmark:api
npm --prefix server run benchmark:db
npm --prefix server run benchmark:memory
npm --prefix server run lighthouse:isolated
npm run gate:api
npm run gate:lighthouse
```

For API comparisons, retain an independent baseline and supply it when checking a newly measured result:

```bash
npm run gate:api -- server/performance-results/api.json baseline-api.json
```

Lighthouse gates expect exactly three fresh JSON reports in `client/lighthouse-report`. Preserve historical reports separately. Never compare a report with itself to claim an improvement.

```bash
npm --prefix client run report:performance
npm --prefix client run build
npm --prefix client run analyze:bundle
npm --prefix client run test:bundle
```

Benchmarks should use comparable hardware, browser settings and test fixtures. Performance scores vary by environment; no universal score or response time is promised.

## Docker

The repository includes backend and frontend Dockerfiles, an Nginx reverse proxy configuration and a development Compose stack with MongoDB.

1. Prepare `server/.env` with generated JWT secrets as described above.
2. Create a private root `.env` containing `MONGO_ROOT_USER` and `MONGO_ROOT_PASSWORD`. Set strong development credentials; the Compose URI interpolates them, so use URI-safe characters or adjust the connection string to encode special characters.
3. Run from the repository root:

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f backend
```

Open http://localhost:8080. The frontend image uses the `/api-proxy` prefix and Nginx forwards requests to the backend. Compose overrides cookies for local HTTP and disables AI. These settings are intended for local development, not as-is production deployment.

```bash
docker compose down
```

Do not remove the MongoDB volume unless you intentionally want to delete its stored data.

## Deployment

Target architecture: Vercel frontend, Render Express backend and MongoDB Atlas. The URLs below are placeholders; replace them with verified deployment origins.

### MongoDB Atlas

Create a dedicated database and least-privilege application user. Configure network access for the backend deployment and store the connection URI only in the backend environment. Verify readiness and create required indexes. Do not use the test or seed database for production.

### Render backend

| Setting           | Value         |
| ----------------- | ------------- |
| Root directory    | server        |
| Node.js           | 24+           |
| Build command     | npm ci        |
| Start command     | npm start     |
| Health check path | /health/ready |

Use the hosting service's assigned PORT. Configure production variables:

```dotenv
NODE_ENV=production
MONGODB_URI=REPLACE_WITH_PRIVATE_ATLAS_URI
CLIENT_ORIGINS=https://resume.example.com
JWT_ACCESS_SECRET=REPLACE_WITH_FIRST_PRIVATE_SECRET
JWT_REFRESH_SECRET=REPLACE_WITH_SECOND_PRIVATE_SECRET
COOKIE_SECURE=true
COOKIE_SAME_SITE=lax
AI_ENABLED=false
```

Set `TRUST_PROXY_HOPS` to match the verified proxy topology. Enable Gemini/Ollama Cloud after the base deployment passes verification.

### Vercel frontend

| Setting          | Value         |
| ---------------- | ------------- |
| Root directory   | client        |
| Framework        | Vite          |
| Install command  | npm ci        |
| Build command    | npm run build |
| Output directory | dist          |

```dotenv
VITE_API_URL=https://api.example.com
VITE_SITE_URL=https://resume.example.com
VITE_PERFORMANCE=false
VITE_WEB_VITALS=false
```

The included `client/vercel.json` configures SPA rewrites and static asset cache headers.

Prefer same-site HTTPS custom domains such as `resume.example.com` and `api.example.com` so credentialed requests can use SameSite=Lax. Different sites (for example default hosting domains) may require SameSite=None with Secure, and browser third-party cookie restrictions can still prevent authentication. Verify registration, login, refresh, reload and logout in real browsers; choose a trusted same-origin proxy or same-site domains if needed. Do not weaken CSRF or CORS to work around cookie errors.

### CI and production verification

The included GitHub Actions workflows define project quality checks, browser and performance regression checks, and Lighthouse validation. Configure required checks for your protected branch after confirming their actual run results. Never commit production credentials to workflow files.

Run after setting the real frontend and API origins:

```powershell
$env:SMOKE_CLIENT_ORIGIN = "https://resume.example.com"
npm run smoke -- https://api.example.com
npm run check:production -- https://resume.example.com https://api.example.com
```

The production check verifies landing/login navigation, asset caching, API readiness, CORS and private endpoint rejection. Also manually complete registration, resume editing/autosave, external PDF analysis, AI fallback and PDF export using a disposable test account. Avoid load testing production without approval.

## Security and privacy

- HTTP-only cookie authentication, refresh-token rotation and account-scoped cache cleanup.
- Explicit trusted origins, CSRF header and origin checks, authentication/authorization middleware, rate limiting, Zod validation and password hashing.
- Owner-scoped resume access; admin-only diagnostics and runtime metrics.
- Separate frontend public configuration and backend private credentials.
- No-store headers for private responses, bounded AI requests and temporary external PDF analysis.
- Resume content submitted to AI tasks may be processed by the selected external provider; review its data-handling terms before sharing personal information.
- Never commit actual environment files, private keys or real user resumes. Use placeholders in documentation and fixtures.
- If a secret was ever committed, revoke/rotate it and assess historical exposure. Deleting the current file alone does not erase old commits.

## Troubleshooting

| Issue                                   | What to check                                                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Missing environment validation error    | Use the exact validated variable names, valid numeric values, distinct 64+ character JWT secrets and an accessible database |
| Cannot verify session                   | Confirm API origin, backend health, CORS, cookie policy and consistent base URLs                                            |
| Port 4173 or 18138 already in use       | Stop only the verified leftover test process or related preview server; rerun the isolated command                          |
| MongoDB test binary download fails      | Check DNS/network availability and the mongodb-memory-server cache; do not point tests at production                        |
| AI service disabled / unavailable       | Check AI_ENABLED, provider order, actual model IDs, API access, attempt budget and quotas                                   |
| PDF commands unavailable                | Install Poppler and verify PATH; export a text-based PDF for analysis                                                       |
| Lighthouse report count mismatch        | Archive previous reports and generate exactly three fresh reports before running the gate                                   |
| SEO score incomplete on localhost       | Set the real canonical HTTPS site origin for a production build; do not index private workspace routes                      |
| Changes to VITE variables not reflected | Rebuild the frontend, then restart preview or redeploy                                                                      |

## Contributing

1. Fork the repository or create a feature branch if you have write access.
2. Make changes without committing private configuration.
3. Run relevant lint, tests and security/quality checks.
4. Commit clear, scoped changes and submit a pull request.
5. Review the CI result and verify user-facing behavior before merging.

```bash
git switch -c feature/your-feature
git add .
git commit -m "feat: describe your change"
git push -u origin feature/your-feature
```

## Author

**Dharmendra Mahilange** — Full Stack / MERN Developer

GitHub: [@Dharmendra110](https://github.com/Dharmendra110)

## License

The package metadata declares ISC. Refer to any LICENSE file in the repository for the actual license grant; if absent, add an ISC LICENSE only after the repository owner confirms the intended licensing terms.
