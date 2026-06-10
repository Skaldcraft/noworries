# Action Plan — NoWorries

**Date:** 2026-06-10
**Mode:** Delivery
**Builder:** AI Assistant

---

## 1. Planning Summary

- **Mode used:** Delivery — full sprint-oriented plan with sequenced dependency chains, ownership, and quality gates.
- **Source artifacts consumed:**
  - `noworries_project-overview_20260610.md` (Deep mode)
  - `noworries_security-review_20260610.md` (Comprehensive mode)
  - `noworries_code-quality-performance-optimizer_20260610.md` (Comprehensive mode)
- **Total actions identified:** 25 (9 Now, 9 Next, 7 Later)
- **Top 3 expected outcomes if Now actions complete:**
  1. Two Critical security vulnerabilities eliminated — PostgreSQL credential exposure and react-router RCE/DoS vector patched.
  2. Foundation testing infrastructure in place — every future change has a safety net.
  3. Production code cleansed of debug leakage and mock-data-only mode — real user-facing data pipeline operational.
- **Conflicts resolved:**
  - SEC-004 (No error monitoring, **High**) vs Overview finding (**Medium**): Higher severity wins → **High**. Both assessments recorded in merged action.
  - SEC-012 (Low) vs Overview findings (Low, Low): Same severity, merged into one action.
  - QP-019 (No bundle size budgets, **Medium**) vs Overview finding (**Medium**): Same severity, merged.
  - QP-001 (Production debug, **High**) vs QP-005 (cacheDebug console, **Medium**): Sub-finding merged into parent action at **High**.
  - SEC-009 (Rate limiter on `/api/search/insights`): Security review escalated from Medium to **High** due to heavy SQL queries — accepted at High.

---

## 2. Action Backlog

| ID | Title | Priority | Source Finding | Severity | Impact | Effort | Owner Profile |
|---|---|---|---|---|---|---|---|
| ACT-001 | Remove default PostgreSQL credentials from source; require env var | Now | SEC-001 | Critical | 5 — unblocks ACT-010, removes active data exposure | S | Backend Engineer |
| ACT-002 | Upgrade react-router-dom to patched version | Now | SEC-002 | Critical | 5 — removes RCE/DoS vector, unblocks security posture | S | Frontend Engineer |
| ACT-003 | Remove production debug logging from cacheDebug | Now | QP-001 / QP-005 | High | 4 — eliminates console noise and wasted state allocation in production | S | Frontend Engineer |
| ACT-004 | Drive MANUAL_PRODUCT_MODE from environment variable | Now | QP-009 | High | 5 — enables real product data; unblocks the entire PAAPI data pipeline | S | Full-stack Developer |
| ACT-005 | Add test infrastructure (Vitest + first smoke test) | Now | Overview (High — No automated tests) | High | 5 — unblocks CI pipeline (ACT-014), establishes safety net for all future work | S | QA Engineer |
| ACT-006 | Add robots.txt with AI bot crawl rules | Now | Overview (Medium — Limited AI Discoverability) | Medium | 3 — improves AI crawler access control and discoverability | S | Technical Lead |
| ACT-007 | Add package.json metadata (license, description, author) | Now | Overview (Low — No license, No package metadata) / SEC-012 | Low | 1 — legal clarity, project professionalism | S | Technical Lead |
| ACT-008 | Add rate limiter to /api/search/insights endpoint | Now | SEC-009 | High | 4 — prevents DoS via expensive aggregation queries | S | Backend Engineer |
| ACT-009 | Restrict Vite dev server allowedHosts | Now | SEC-011 | Medium | 3 — eliminates DNS rebinding attack surface in dev | S | Frontend Engineer |
| ACT-010 | Add API key authentication to backend endpoints | Next | SEC-003 | High | 4 — protects PAAPI proxy, search analytics, and server resources | M | Backend Engineer |
| ACT-011 | Integrate Sentry error monitoring and structured logging | Next | SEC-004 / Overview (Medium — No error tracking) | High | 4 — transforms blind production into observable system; enables incident response | M | Backend Engineer + Frontend Engineer |
| ACT-012 | Remove duplicate dedup — unify in profiles.js only | Next | Overview (High — Duplicate dedup logic) | High | 4 — eliminates risk of future dedup divergence between ResultsGrid and profiles.js | M | Frontend Engineer |
| ACT-013 | Replace framer-motion with CSS animations on PromotionPage | Next | QP-002 | High | 3 — removes 111 KB vendor chunk for trivial animations | M | Frontend Engineer |
| ACT-014 | Add GitHub Actions CI pipeline | Next | Overview (High — No CI/CD pipeline) | High | 5 — automated quality gates for lint, build, and test; unblocks safe collaboration | M | DevOps / Platform Engineer |
| ACT-015 | Implement structured data for AI engines (FAQ, Product, BreadcrumbList) | Next | Overview (Medium — Limited AI Discoverability) | Medium | 3 — improves AEO/GEO readiness and AI search visibility | M | Frontend Engineer |
| ACT-016 | Add bundle visualization and size budget | Next | QP-019 / Overview (Medium — No bundle size monitoring) | Medium | 3 — prevents asset bloat; surfaces optimization opportunities | M | Frontend Engineer |
| ACT-017 | Deduplicate critical.css and index.css | Next | QP-020 | Medium | 3 — reduces CSS maintenance burden and file size | M | Frontend Engineer |
| ACT-018 | Audit and clean up production dependencies (pg, dotenv, node-fetch, @types/*) | Next | QP-014 / QP-015 / QP-016 / QP-017 | Medium | 2 — reduces dependency surface area and payload weight | M | Backend Engineer |
| ACT-019 | Migrate to TypeScript | Later | Overview (Medium — No TypeScript) | Medium | 3 — eliminates class of runtime errors; improves refactoring safety | XL | Technical Lead |
| ACT-020 | Remove dead code and empty artifacts | Later | QP-003 / QP-004 / QP-006 / QP-007 / QP-008 / QP-010 / QP-012 | Medium | 2 — reduces repo size and maintenance drag | M | Full-stack Developer |
| ACT-021 | Add Permissions-Policy header | Later | SEC-008 | Low | 1 — hardens security headers baseline | S | DevOps / Platform Engineer |
| ACT-022 | Extract Amazon affiliate tag to environment variable | Later | SEC-007 | Low | 2 — decouples codebase from specific affiliate account | M | Backend Engineer |
| ACT-023 | Review and refactor dangerouslySetInnerHTML usage | Later | SEC-006 | Medium | 2 — eliminates potential XSS path if content pipeline changes | M | Frontend Engineer |
| ACT-024 | Optimize video delivery for no-mas-estres.mp4 | Later | QP-011 | Medium | 2 — reduces 2.4 MB payload; improves page load performance | S | Frontend Engineer |
| ACT-025 | Configuration cleanup: Tailwind paths, explicit sourcemap, Vite CORS | Later | QP-013 / QP-018 / SEC-005 | Medium | 2 — aligns config with best practices; removes permissive dev settings | S | Frontend Engineer |

---

## 3. Dependency Map

```
Now (no blocking dependencies between Now actions — all parallel):
  ACT-001  ACT-002  ACT-003  ACT-004  ACT-005  ACT-006  ACT-007  ACT-008  ACT-009

Next (prerequisite chains):
  ACT-005 → ACT-014                                [test infra must exist before CI pipeline]
  ACT-001 → ACT-010                                  [DB must be secured before adding API auth]
  ACT-004 — enables verification of real PAAPI flow  [env-driven mode enables testing API endpoints]
  ACT-016 — benefits from ACT-003 (bundle size after debug removal is accurate baseline)

  ACT-011  ACT-012  ACT-013  ACT-015  ACT-017  ACT-018  (no prerequisites — parallel)

Later:
  ACT-014 → ACT-019 (CI pipeline helpful for TypeScript migration validation)
  ACT-005 → ACT-023   (testing infra helpful for verifying XSS fix)
  All other Later actions have no strict prerequisites

Blockers:
  ACT-001 blocks ACT-010  (API auth depends on secured database credentials)
  ACT-005 blocks ACT-014  (CI pipeline needs tests to run)

Parallel tracks (Now):
  Track A: Security hardening — ACT-001, ACT-002, ACT-008, ACT-009
  Track B: Code quality — ACT-003, ACT-004, ACT-005, ACT-006, ACT-007

Parallel tracks (Next):
  Track A: Access control — ACT-010, ACT-011
  Track B: Performance & bundle — ACT-013, ACT-016, ACT-017, ACT-018
  Track C: Code health — ACT-012, ACT-014, ACT-015
```

---

## 4. Action Packages (Now and Next)

---

### ACT-001: Remove default PostgreSQL credentials from source; require env var

- **Objective:** Eliminate hardcoded `postgres:postgres` DB credentials that give any network actor full database access. Require `PGPASSWORD` environment variable with no fallback.
- **Scope:** `server/static-server.js` lines 64-73 — replace default credentials with env-only config. Add startup guard that crashes with clear message if `PGPASSWORD` is absent or equals known defaults. Excluded: production password rotation or PostgreSQL network ACL changes (those are ops tasks outside this code change).
- **Owner Profile:** Backend Engineer
- **Required Inputs:** `.env.example` for documentation of required vars; production `PGPASSWORD` value from team.
- **Dependencies:** None
- **Parallel with:** All Now actions (ACT-002 through ACT-009)
- **Effort:** S — single file change, one condition check, trivial scope.
- **Risks and Mitigations:**
  - Risk: Server fails to start if env var not set in deployment — Mitigation: Document required env var in DEPLOYMENT.md; verify production env before deploying.
  - Risk: Rollback needed if staging/production deployment doesn't have the env var — Mitigation: The startup guard ensures failure is early and loud, not a silent misconfiguration.
- **Quality Gate:** The modified `static-server.js` must refuse to start the Express server when `PGPASSWORD` is unset or equals `'postgres'`. A `console.error` message must explain the requirement.
- **Rollback Note:** Revert the `Pool` constructor and startup guard to previous commit. Server will start with default credentials again — ensure env var is set before re-deploying the fix.
- **Acceptance Criteria:**
  1. Server crashes at startup with explanatory message when `PGPASSWORD` is unset.
  2. Server crashes at startup when `PGPASSWORD=postgres`.
  3. Server starts normally when a non-default password is set.
  4. No default credential values remain in `server/static-server.js`.

---

### ACT-002: Upgrade react-router-dom to patched version

- **Objective:** Eliminate 4 known CVEs in react-router@7.1.1 including a deserialization RCE (CVSS 8.1) and two DoS vectors.
- **Scope:** Run `npm install react-router-dom@^7.15.0` to pull in the patched minor version. Run `npm audit` to confirm zero high/critical vulns. Run build and smoke test to verify no regressions. Excluded: upgrading other dependencies or changing router configuration.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** None — semver-compatible minor bump.
- **Dependencies:** None
- **Parallel with:** All Now actions
- **Effort:** S — single npm command, verify build, done.
- **Risks and Mitigations:**
  - Risk: Upstream breaking change despite semver compatibility — Mitigation: Verify all routes render correctly after upgrade; the project uses basic route patterns unlikely to break.
- **Quality Gate:** `npm audit` reports zero high or critical vulnerabilities. `npm run build` succeeds.
- **Rollback Note:** Reset `package.json` and `package-lock.json` to previous commit, re-run `npm install`.
- **Acceptance Criteria:**
  1. `npm audit` shows zero high/critical vulnerabilities.
  2. All routes render correctly in dev server.
  3. Production build completes without errors.

---

### ACT-003: Remove production debug logging from cacheDebug

- **Objective:** Eliminate unconditional `console.log`, `console.error`, `console.warn` calls in `cacheDebug.js` and unconditional debug state allocation in `HomePage.jsx` from production builds.
- **Scope:** (a) Wrap all console calls in `cacheDebug.js` behind `if (import.meta.env.DEV)` guards or tree-shake the module from production bundles. (b) Wrap `debugStats` state initialization in `HomePage.jsx` behind `if (import.meta.env.DEV)`. (c) Optionally extract the debug panel (~250 lines) to a lazy-loaded component. Excluded: removing cacheDebug functionality entirely — it can remain for dev use.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Understanding of Vite's `import.meta.env` system.
- **Dependencies:** None
- **Parallel with:** All Now actions
- **Effort:** S — 1-2 files to modify, straightforward conditional guards.
- **Risks and Mitigations:**
  - Risk: Debug access lost in production for troubleshooting — Mitigation: Add a query-param or feature-flag override to re-enable debug panel if needed.
- **Quality Gate:** Production build produces zero `console.log` statements from `cacheDebug.js` or `HomePage.jsx` debug code (verified by grep on minified output or build log).
- **Rollback Note:** Revert the conditional import/guard changes. The debug panel will re-appear in production.
- **Acceptance Criteria:**
  1. No `console.log`/`console.error` from cacheDebug appears in production console.
  2. No debug state objects are allocated in production build (verify via React DevTools profiler or build output inspection).
  3. Dev environment still shows debug panel and console output.

---

### ACT-004: Drive MANUAL_PRODUCT_MODE from environment variable

- **Objective:** Enable real PAAPI product data fetching by making `MANUAL_PRODUCT_MODE` configurable via `VITE_MANUAL_PRODUCT_MODE` env var instead of hardcoded `true`.
- **Scope:** Change `src/config.js:15` from `const manualProductMode = true` to read `import.meta.env.VITE_MANUAL_PRODUCT_MODE` with a default of `true` (backward compatible). Excluded: fixing the PAAPI proxy if it's broken; verifying real API integration — that is a follow-up validation step.
- **Owner Profile:** Full-stack Developer
- **Required Inputs:** Access to `.env` file for testing; understanding of Vite env variable patterns.
- **Dependencies:** None
- **Parallel with:** All Now actions
- **Effort:** S — single line change, one config adjustment.
- **Risks and Mitigations:**
  - Risk: Setting `VITE_MANUAL_PRODUCT_MODE=false` reveals broken PAAPI integration — Mitigation: Keep default as `true` for now. The env-driven approach allows gradual rollout: test in staging first, then flip in production.
- **Quality Gate:** With `VITE_MANUAL_PRODUCT_MODE=false` set, the application fetches real product data (or surfaces the API error cleanly instead of silently showing mock data).
- **Rollback Note:** Restore `const manualProductMode = true` if real API integration is not ready.
- **Acceptance Criteria:**
  1. Setting `VITE_MANUAL_PRODUCT_MODE=false` routes product data requests through real PAAPI proxy.
  2. Setting `VITE_MANUAL_PRODUCT_MODE=true` (or unset) continues to use mock data as before.
  3. No hardcoded `manualProductMode = true` remains in source.

---

### ACT-005: Add test infrastructure (Vitest + first smoke test)

- **Objective:** Establish the foundation for automated testing — install Vitest, add a smoke test that renders the App component, add `npm test` script.
- **Scope:** `npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom`. Create `src/main.test.jsx` with a basic render test. Add test script to `package.json`. Configure Vitest in `vite.config.js` or `vitest.config.js`. Excluded: comprehensive test coverage; component-level or integration tests — this is the skeleton.
- **Owner Profile:** QA Engineer
- **Required Inputs:** Understanding of the Vite project structure and React test patterns.
- **Dependencies:** None
- **Parallel with:** All Now actions
- **Effort:** S — standard Vitest setup for a Vite+React project, one smoke test.
- **Risks and Mitigations:**
  - Risk: Component dependencies (i18next, router) cause test setup complexity — Mitigation: Use simple smoke test with minimal mocking first; expand test patterns incrementally.
- **Quality Gate:** `npm test` runs Vitest, executes the smoke test, and exits with code 0 (pass).
- **Rollback Note:** Revert `package.json` and `package-lock.json` to remove test dependencies; delete test files.
- **Acceptance Criteria:**
  1. `npm test` succeeds with at least one passing test.
  2. Test file verifies that `App.jsx` renders without crashing (or a minimal component smoke test).
  3. Vitest configuration is compatible with Vite's existing config.

---

### ACT-006: Add robots.txt with AI bot crawl rules

- **Objective:** Control AI crawler access and define crawl budget rules for GPTBot, ClaudeBot, PerplexityBot, and other AI bots.
- **Scope:** Create `public/robots.txt` with standard rules: disallow for admin/internal paths, allow public content, set Crawl-delay, add directives for AI bots. Excluded: no XML sitemap generation — that is separate.
- **Owner Profile:** Technical Lead
- **Required Inputs:** Understanding of public site structure (paths to allow/disallow).
- **Dependencies:** None
- **Parallel with:** All Now actions
- **Effort:** S — single file creation.
- **Quality Gate:** `https://noworries.gift/robots.txt` returns the file with correct content-type and rules.
- **Acceptance Criteria:**
  1. `robots.txt` is accessible at site root.
  2. User-agent-specific rules exist for GPTBot, ClaudeBot, PerplexityBot, and generic crawlers.
  3. Public gift pages are allowed; admin/API paths are disallowed.

---

### ACT-007: Add package.json metadata (license, description, author)

- **Objective:** Resolve legal ambiguity and improve project professionalism by adding missing metadata fields to `package.json`.
- **Scope:** Edit `package.json` to add `license: "UNLICENSED"` or appropriate license, `description` field summarizing the project, and `author` field. Excluded: choosing a specific open-source license — decision deferred to project owner.
- **Owner Profile:** Technical Lead
- **Required Inputs:** Decision on license type from Product Owner.
- **Dependencies:** None
- **Parallel with:** All Now actions
- **Effort:** S — three field additions, no code changes.
- **Quality Gate:** `package.json` contains non-empty `license`, `description`, and `author` fields.
- **Acceptance Criteria:**
  1. `npm pkg get license` returns a value.
  2. `npm pkg get description` returns a non-empty string.
  3. `npm pkg get author` returns a value.

---

### ACT-008: Add rate limiter to /api/search/insights endpoint

- **Objective:** Prevent DoS via repeated calls to the expensive `/api/search/insights` endpoint that performs 4 parallel SQL aggregation queries.
- **Scope:** Add `searchInsightsRateLimit` middleware (e.g., 5 req/min per IP) to the `/api/search/insights` route in `server/static-server.js`. The project already uses `express-rate-limit` for other endpoints. Excluded: adding query timeout guards or optimizing the SQL queries themselves.
- **Owner Profile:** Backend Engineer
- **Required Inputs:** Familiarity with existing rate limiter patterns in `server/static-server.js`.
- **Dependencies:** None
- **Parallel with:** All Now actions
- **Effort:** S — follow existing rate limiter pattern; one route addition.
- **Risks and Mitigations:**
  - Risk: Legitimate usage exceeding 5 req/min — Mitigation: Threshold is configurable; monitor and adjust. The endpoint is for admin analytics, not user-facing.
- **Quality Gate:** 6th request from same IP within one minute returns HTTP 429.
- **Rollback Note:** Remove the `searchInsightsRateLimit` middleware from the `/api/search/insights` route.
- **Acceptance Criteria:**
  1. First 5 requests from an IP within 60 seconds succeed normally.
  2. 6th request from same IP within 60 seconds returns HTTP 429 with appropriate Retry-After header.

---

### ACT-009: Restrict Vite dev server allowedHosts

- **Objective:** Eliminate DNS rebinding attack surface in development by removing permissive `allowedHosts: true` config.
- **Scope:** Remove `allowedHosts: true` from `vite.config.js`. Replace with explicit allow list `['localhost', '127.0.0.1']` or remove the line entirely (Vite defaults to restricting to localhost). Excluded: changing any other Vite dev server security settings.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Access to `vite.config.js`.
- **Dependencies:** None
- **Parallel with:** All Now actions
- **Effort:** S — single config line change.
- **Quality Gate:** Accessing the Vite dev server via a spoofed hostname (e.g., `evil.com`) returns a 403 response.
- **Rollback Note:** Re-add `allowedHosts: true`.
- **Acceptance Criteria:**
  1. Dev server accessible via `localhost` and `127.0.0.1`.
  2. Dev server returns 403 when accessed via any other hostname.

---

### ACT-010: Add API key authentication to backend endpoints

- **Objective:** Protect PAAPI proxy, search analytics, and server resources from unauthenticated access.
- **Scope:** Add API key middleware (x-api-key header check) to `/api/products` and `/api/search/insights` endpoints in `server/static-server.js`. Configure API key via environment variable. Excluded: authentication for `/api/gifts/search` and `/api/search/log` (these are consumed by the client-side app and need public access); user account system or OAuth.
- **Owner Profile:** Backend Engineer
- **Required Inputs:** Environment variable name for API key (e.g., `API_KEY`); decision on which endpoints require auth.
- **Dependencies:** ACT-001 (database should be secured before adding broader API controls)
- **Parallel with:** ACT-011, ACT-012, ACT-013, ACT-015, ACT-016, ACT-017, ACT-018
- **Effort:** M — middleware creation, route integration, env var wiring, testing authenticated and unauthenticated flows.
- **Risks and Mitigations:**
  - Risk: Breaking client-side search or gift display if public endpoints accidentally get auth — Mitigation: Only target `/api/products` and `/api/search/insights`; keep `/api/gifts/search` and `/api/search/log` public.
  - Risk: Losing access to PAAPI proxy if API key is misconfigured — Mitigation: Add startup validation that logs a warning if API key env var is unset.
- **Quality Gate:** Unauthenticated requests to `/api/products` and `/api/search/insights` return 401. Authenticated requests with valid API key succeed.
- **Rollback Note:** Remove the API key middleware from the route chain and env var check.
- **Acceptance Criteria:**
  1. `curl /api/products` without `x-api-key` header returns 401.
  2. `curl /api/products` with valid `x-api-key` header returns normal response.
  3. `/api/gifts/search` and `/api/search/log` remain publicly accessible.
  4. API key is configurable via environment variable, not hardcoded.

---

### ACT-011: Integrate Sentry error monitoring and structured logging

- **Objective:** Transform blind production into an observable system with error capture, structured logging, and incident response capability.
- **Scope:** (a) Install `@sentry/node` and `@sentry/react`. (b) Configure Sentry DSN via environment variable. (c) Instrument Express error middleware and React error boundaries. (d) Add structured logging with `pino` or enable Sentry's built-in breadcrumbs. (e) Complete the TODO stubs in `telemetry.js`. Excluded: defining alert thresholds or incident response runbook (follow-up ops task).
- **Owner Profile:** Backend Engineer + Frontend Engineer
- **Required Inputs:** Sentry DSN (free tier); decision on logging library (pino recommended for simplicity).
- **Dependencies:** None
- **Parallel with:** ACT-010, ACT-012, ACT-013, ACT-015, ACT-016, ACT-017, ACT-018
- **Effort:** M — Sentry SDK installation, error middleware wiring, React error boundary integration, logging configuration, testing.
- **Risks and Mitigations:**
  - Risk: Sentry DSN leakage — Mitigation: Use environment variable, not hardcoded value; add DSN to `.env.example`.
  - Risk: Overhead from error tracking — Mitigation: Sentry has negligible performance impact; configure sample rate for production.
- **Quality Gate:** An intentional unhandled error (e.g., throw in a test route) generates a captured event in Sentry dashboard within 1 minute.
- **Rollback Note:** Remove Sentry DSN from env, uninstall packages, revert telemetry.js changes.
- **Acceptance Criteria:**
  1. Intentional server error captured in Sentry dashboard.
  2. Intentional client-side error captured in Sentry dashboard (via React error boundary).
  3. Server logs include structured entries with timestamp, level, and context.
  4. `telemetry.js` no longer has TODO comments for Sentry integration.
  5. DSN is configured via environment variable, not hardcoded.

---

### ACT-012: Remove duplicate dedup — unify in profiles.js only

- **Objective:** Eliminate risk of future dedup divergence by centralizing all gift deduplication logic in `profiles.js`, removing the independent implementation in `ResultsGrid.jsx`.
- **Scope:** Refactor `ResultsGrid.jsx` landing view to consume `getSortedUniqueGifts()` result from `profiles.js` instead of re-implementing profile+price range dedup. Remove inline dedup logic from `ResultsGrid.jsx`. Excluded: changing any dedup behavior or criteria — preserve current strategy (keep highest index = newest addition).
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Understanding of the current dedup fix applied in the last session; familiarity with `profiles.js` and `ResultsGrid.jsx`.
- **Dependencies:** None
- **Parallel with:** ACT-010, ACT-011, ACT-013, ACT-015, ACT-016, ACT-017, ACT-018
- **Effort:** M — identify the inline dedup block, refactor to shared function, test all profile+price range filter combinations.
- **Risks and Mitigations:**
  - Risk: Introducing new dedup bugs if the shared function behaves differently — Mitigation: Write a test case that verifies dedup behavior for known edge cases (same ASIN, same profile+price, multiple price ranges).
- **Quality Gate:** All current profile+price filter combinations produce identical gift sets before and after the refactor. Verified by comparing rendered output for each profile.
- **Rollback Note:** Revert `ResultsGrid.jsx` to previous implementation with inline dedup.
- **Acceptance Criteria:**
  1. No duplicate gifts appear in any profile+price range combination.
  2. Newest gifts appear correctly when multiple gifts share the same profile+price range.
  3. No dedup logic remains in `ResultsGrid.jsx` — all dedup is in `profiles.js`.
  4. Existing test (from ACT-005) passes for each profile filter.

---

### ACT-013: Replace framer-motion with CSS animations on PromotionPage

- **Objective:** Remove 111 KB vendor-motion chunk by replacing framer-motion-based animations with CSS transitions or `@keyframes`, eliminating a heavy dependency used for trivial opacity/translate fades.
- **Scope:** Rewrite all `motion.div` animations in `src/pages/PromotionPage.jsx` using CSS transitions/animations. Uninstall `framer-motion` from `package.json`. Verify no other component imports framer-motion. Excluded: changing any other animation library or component.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Familiarity with PromotionPage animations; understanding of CSS transition/animation equivalents.
- **Dependencies:** None
- **Parallel with:** ACT-010, ACT-011, ACT-012, ACT-015, ACT-016, ACT-017, ACT-018
- **Effort:** M — identify all motion components, replace with CSS, verify visual parity, remove dependency.
- **Risks and Mitigations:**
  - Risk: Subtle animation timing/curve differences — Mitigation: Use `transition` with matching duration and easing; inspect side-by-side in dev.
  - Risk: `useReducedMotion` accessibility support lost — Mitigation: Implement equivalent `@media (prefers-reduced-motion: reduce)` rule.
- **Quality Gate:** PromotionPage animations function identically (opacity, translate, background cycling) without framer-motion. Build output no longer contains a separate vendor-motion chunk.
- **Rollback Note:** Re-add framer-motion to package.json, restore imports, revert component changes.
- **Acceptance Criteria:**
  1. PromotionPage fade-in, scroll, and background animations work with CSS only.
  2. `npm ls framer-motion` shows no installed package.
  3. Production build has no vendor-motion chunk (or it is significantly reduced).
  4. `prefers-reduced-motion` media query respected.

---

### ACT-014: Add GitHub Actions CI pipeline

- **Objective:** Automate quality gates — lint, test, and build run on every push and PR, catching errors before deploy.
- **Scope:** Create `.github/workflows/ci.yml` with jobs for: (a) lint (ESLint), (b) test (Vitest), (c) build (Vite production build). Configure Node version from `.nvmrc`. Add status badge to README. Excluded: deployment automation; Docker build; end-to-end tests.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** GitHub repository with Actions enabled; understanding of existing `.nvmrc`, `eslint.config.mjs`, and build scripts.
- **Dependencies:** ACT-005 (test infrastructure must exist for test job to run)
- **Parallel with:** ACT-010, ACT-011, ACT-012, ACT-013, ACT-015, ACT-016, ACT-017, ACT-018
- **Effort:** M — standard CI YAML creation, three jobs, integration test.
- **Risks and Mitigations:**
  - Risk: CI runner minutes/cost — Mitigation: GitHub Actions free tier sufficient for this project's commit frequency.
  - Risk: ESLint config not compatible with CI environment — Mitigation: Test workflow on a branch first.
- **Quality Gate:** Pushing to a branch triggers the workflow. All three jobs (lint, test, build) complete successfully.
- **Rollback Note:** Disable or delete the workflow file from `.github/workflows/` to stop CI execution.
- **Acceptance Criteria:**
  1. Push to any branch triggers CI workflow automatically.
  2. Lint job passes with zero errors.
  3. Test job passes (Vitest output shows success).
  4. Build job produces a valid `dist/` output.
  5. PR shows status checks for all three jobs.

---

### ACT-015: Implement structured data for AI engines

- **Objective:** Improve AEO/GEO readiness by adding structured data markup (JSON-LD) for FAQ, Product, and BreadcrumbList schemas, increasing discoverability via AI search surfaces.
- **Scope:** Add JSON-LD `<script type="application/ld+json">` blocks to: (a) homepage — Organization schema, (b) profile pages — ItemList schema with Product items, (c) search results — BreadcrumbList schema. Use `react-helmet-async` (already in project) or direct `<script>` injection. Excluded: robots.txt changes (ACT-006); sitemap generation; AI bot crawl rules — those are separate actions.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Understanding of schema.org types; access to Helmet component usage in existing pages.
- **Dependencies:** None
- **Parallel with:** ACT-010, ACT-011, ACT-012, ACT-013, ACT-016, ACT-017, ACT-018
- **Effort:** M — research applicable schemas, implement in up to 3 page components, validate with Google Rich Results Test.
- **Risks and Mitigations:**
  - Risk: Invalid structured data causing search penalty — Mitigation: Validate all JSON-LD with Google's Rich Results Test before deployment.
  - Risk: Schema not matching actual page content — Mitigation: Keep schemas tightly scoped to what the page actually represents.
- **Quality Gate:** Google Rich Results Test validates all structured data blocks with zero errors.
- **Acceptance Criteria:**
  1. Homepage emits Organization JSON-LD schema.
  2. Profile pages emit ItemList schema with individual Product entries.
  3. Search result pages emit BreadcrumbList schema.
  4. No validation errors in Google Rich Results Test or Schema.org validator.

---

### ACT-016: Add bundle visualization and size budget

- **Objective:** Gain visibility into bundle composition and prevent size regressions by adding `vite-plugin-visualizer` and setting size budgets.
- **Scope:** Install `vite-plugin-visualizer`. Add visualizer plugin to `vite.config.js` (dev-only or conditional). Set `build.chunkSizeWarningLimit` and `build.assetsInlineLimit` in Vite config. Add a `bundle-report` npm script. Excluded: CI integration for bundle size checks (deferred to later CI enhancements).
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Access to `vite.config.js`.
- **Dependencies:** None (but benefits from ACT-003 completing first so the baseline reflects production-only code)
- **Parallel with:** ACT-010, ACT-011, ACT-012, ACT-013, ACT-015, ACT-017, ACT-018
- **Effort:** M — plugin installation, config changes, running analysis, interpreting results.
- **Risks and Mitigations:**
  - Risk: Plugin exposes bundle details in production — Mitigation: Conditionally load visualizer only in dev mode.
- **Quality Gate:** Running the bundle-report script produces an interactive visualization showing all chunks with sizes.
- **Acceptance Criteria:**
  1. `npm run build` with visualizer enabled produces a report file in `dist/`.
  2. Vite emits warnings when any chunk exceeds configured size budget.
  3. `build.chunkSizeWarningLimit` is set explicitly.

---

### ACT-017: Deduplicate critical.css and index.css

- **Objective:** Reduce CSS maintenance burden by eliminating ~90% rule duplication between `critical.css` (631 lines) and `index.css` (1099 lines).
- **Scope:** Audit CSS rules in both files. (a) If `critical.css` contains all above-fold styles, extract only above-fold rules from `index.css` and deduplicate. (b) OR automate critical CSS generation with `critters` instead of manual maintenance. Excluded: full CSS refactor or reorganization — scope is deduplication only.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Understanding of how critical.css is currently inlined at build time.
- **Dependencies:** None (requires understanding of current inline-CSS build step)
- **Parallel with:** ACT-010, ACT-011, ACT-012, ACT-013, ACT-015, ACT-016, ACT-018
- **Effort:** M — CSS audit, dedup rules, verify no visual regressions across pages.
- **Risks and Mitigations:**
  - Risk: Removing a "duplicate" that was intentionally separate — Mitigation: Audit carefully; if critical CSS serves a specific inline purpose, keep the copy and document the relationship.
- **Quality Gate:** After dedup, `critical.css` contains only above-fold styles that differ from `index.css`. No visual regressions on any route.
- **Acceptance Criteria:**
  1. No CSS rules are duplicated between `critical.css` and `index.css`.
  2. All routes render with identical visual appearance (compare screenshots before/after).
  3. Build process still inlines critical CSS correctly.

---

### ACT-018: Audit and clean up production dependencies

- **Objective:** Reduce dependency surface area by moving dev-only packages to devDependencies and removing unused packages.
- **Scope:** (a) Move `dotenv` to devDependencies. (b) Move `pg` to devDependencies OR confirm its production usage (if confirmed, document the dependency). (c) Replace `node-fetch` with native Node 18+ `fetch`. (d) Remove unused `@types/*` packages. Excluded: framer-motion removal (ACT-013); broader dependency audit beyond these four items.
- **Owner Profile:** Backend Engineer
- **Required Inputs:** Confirmation of `pg` production usage from server-side inspection.
- **Dependencies:** None
- **Parallel with:** ACT-010, ACT-011, ACT-012, ACT-013, ACT-015, ACT-016, ACT-017
- **Effort:** M — audit each dependency, make changes, test build and server startup.
- **Risks and Mitigations:**
  - Risk: `pg` is used in production server code — Mitigation: Inspect server imports; if used, keep in production deps but document the purpose.
  - Risk: `node-fetch` replacement breaks Node 18- compatibility — Mitigation: Node 18+ has stable global fetch; confirm project Node version from `.nvmrc`.
- **Quality Gate:** `npm ls --all` shows only intended production dependencies. Build and server start without errors.
- **Acceptance Criteria:**
  1. `dotenv` listed in devDependencies only.
  2. `pg` correctly categorized (prod or dev) based on actual usage.
  3. `node-fetch` removed; native `fetch` used throughout.
  4. `@types/node`, `@types/react`, `@types/react-dom` removed.
  5. Server starts and serve pages correctly after changes.

---

## 5. Later Roadmap

| ID | Title | Rationale for Deferral | Prerequisite Actions | Effort |
|---|---|---|---|---|
| ACT-019 | Migrate to TypeScript | XL effort — multi-sprint architectural change. Requires CI (ACT-014) and test infrastructure (ACT-005) to be in place for safe migration. | ACT-005, ACT-014 | XL |
| ACT-020 | Remove dead code and empty artifacts | Medium priority; no immediate operational risk. Best done after CI and tests provide safety net. | ACT-005, ACT-014 | M |
| ACT-021 | Add Permissions-Policy header | Low severity — hardening, not blocking. Quick standalone change. | None | S |
| ACT-022 | Extract Amazon affiliate tag to environment variable | Low severity; semi-automated search-and-replace across ~250 locations. Codebase is functional as-is. | None | M |
| ACT-023 | Review and refactor dangerouslySetInnerHTML | Medium severity but confidence is Medium (no current exploit path). Requires verification of content pipeline. | ACT-005 (for regression testing) | M |
| ACT-024 | Optimize video delivery for no-mas-estres.mp4 | Medium priority; no immediate performance crisis. 2.4 MB video compresses well with modern codecs. | None | S |
| ACT-025 | Configuration cleanup: Tailwind paths, explicit sourcemap, Vite CORS | Low-medium severity; no functional impact. Quick polish items grouped for efficiency. | None | S |

---

## 6. Risk and Control Plan

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Server outage after ACT-001 deployment if PGPASSWORD not set in production | Medium | High — site goes down | Deploy env var first, verify with `/api/health`, then deploy code change. Staging test required. |
| ACT-002 react-router upgrade introduces subtle routing regression | Low | Medium — some pages 404 | Test all 4 routes in dev before deploying; rollback plan ready. |
| ACT-004 MANUAL_PRODUCT_MODE=false reveals broken PAAPI integration mid-sprint | Medium | Medium — users see no product data | Keep default as `true`; test in staging first. Set env var to `false` only after PAAPI proxy is verified. |
| ACT-010 API key not rotated or leaked | Low | Medium — unauthorized access to PAAPI proxy | Generate strong random API key; add to `.env.example` only as placeholder. |
| Parallel execution of Now actions creates merge conflicts in shared files | Low | Low — minor rebase work | Most Now actions modify different files (SEC-001: static-server.js, SEC-002: package.json, QP-001: cacheDebug.js, QP-009: config.js). Low conflict surface. |
| ACT-017 CSS dedup accidentally removes needed critical CSS | Low | Medium — layout flash or broken above-fold rendering | Review dedup in a branch; compare screenshots before/after for all routes. |
| Team capacity insufficient to complete 9 Now + 9 Next in one sprint | Medium | Medium — overflow to next sprint | Effort estimates are directional. If Now actions exceed 5 days total, split into two sprints. Prioritize ACT-001, ACT-002, ACT-005 as mandatory. |

### Quality Gates for High-Risk Changes

| Action | Quality Gate |
|---|---|
| ACT-001 | Production env var verified before deployment; server starts in staging with new code |
| ACT-002 | All routes verified in dev + CI build passes before merge |
| ACT-004 | Tested in staging with both true and false values |
| ACT-010 | Authenticated and unauthenticated request tests both pass |

---

## 7. Success Metrics

### Leading Indicators (visible within 1–2 weeks)

| Metric | How to Measure | Target |
|---|---|---|
| npm audit result | Run `npm audit` | Zero high/critical vulns |
| Test suite passes | Run `npm test` | >= 1 passing test with exit code 0 |
| Production console clean | Check browser console on production site | No cacheDebug console.log/error/warn |
| robots.txt accessible | `curl https://noworries.gift/robots.txt` | Returns 200 with valid rules |
| Rate limiter active | Send 6 requests in 60s to `/api/search/insights` | 6th request returns 429 |
| Vite allowedHosts restricted | Access dev server via spoofed hostname | Returns 403 |
| Server fails without PGPASSWORD | Start server with PGPASSWORD unset | Process exits with clear error message |
| env-driven MANUAL_PRODUCT_MODE | Set VITE_MANUAL_PRODUCT_MODE=false in dev | Product data requests route through PAAPI |

### Lagging Indicators (measurable after 1–2 sprints)

| Metric | How to Measure | Target |
|---|---|---|
| CI pipeline green | GitHub Actions status on PRs | Lint, test, build all pass on every PR |
| Error monitoring operational | Intentional error thrown in staging | Captured in Sentry dashboard |
| Bundle size tracked | Bundle visualizer report | All chunks within configured size budget |
| API auth functional | Unauthenticated request to /api/products | Returns 401 |
| No duplicate dedup | Code review of ResultsGrid.jsx | No inline dedup logic — all in profiles.js |
| framer-motion removed | `npm ls framer-motion` / build output | Not installed; no vendor-motion chunk |
| Duplicate CSS resolved | Diff between critical.css and index.css | No identical rule blocks |
| Dependencies cleaned | `npm ls --prod` | Only necessary production deps |

---

## 8. Open Unknowns

### Dropped Action Candidates (no clear acceptance criterion)

| Finding | Reason Dropped | Notes |
|---|---|---|
| Scroll position performance (synchronous sessionStorage in HomePage.jsx) | No measurable acceptance criterion; synchronous sessionStorage is an acceptable pattern | Low impact; revisit if Lighthouse complains |
| Layout thrashing risk in profile sorting (profiles.js getSelectionScore) | Medium confidence, no DOM access, data-only operations | Low risk; defer unless profiling shows an issue |
| Unbounded cache growth in PAAPI sessionStorage | Current risk is low (~110 products, 5-10 MB browser limit) | Monitor if catalog grows beyond 500+ products |

### Findings Requiring Clarification Before Actionable

| Unknown | Why It Matters | What Would Resolve It |
|---|---|---|
| PostgreSQL production configuration (TLS, network ACLs, pg_hba.conf) | SEC-001 remediation depends on ops team validating actual deployment | Live config audit by ops/DevOps |
| Whether `/api/search/log` endpoint is implemented on the server side | QP-023 describes wasted requests if endpoint doesn't exist | Server-side route inspection or deploy test |
| Whether real PAAPI proxy (`/api/products`) is functional | ACT-004 unblocks real data, but PAAPI may not work end-to-end | Manual test with `VITE_MANUAL_PRODUCT_MODE=false` in staging |
| Catalog update frequency | Impacts caching strategy for data-gifts chunk (QP-025) | Ask Product Owner or review git history of gifts.json |
| Whether `pg` dependency is actively used in production server code | Determines if pg stays in production deps or moves to devDeps | Inspect server route imports; check migration execution |
| Content pipeline relationship to gift catalog (content-seo-briefs.js) | Impacts structured data strategy and E-E-A-T scope | Review content-seo-briefs.js usage in templates |
| US market deployment status (Amazon.com, tag=noworriesgift-20) | No English locale translations found; multi-market scope unclear | Product Owner decision on market expansion |

### Feasibility Notes

- **ACT-019 (TypeScript migration)** feasibility depends on team's TypeScript experience and available sprint time. The XL estimate assumes incremental migration with type coverage enforcement.
- **ACT-004 (MANUAL_PRODUCT_MODE)** may reveal that the PAAPI proxy requires additional work. If so, escalate from Now to a blocker and create a follow-up action for PAAPI repair.
- **ACT-010 (API auth)** assumes the team can decide on an API key scheme. If this requires Product Owner approval, factor in a 1-day waiting period.
