# Security Review — NoWorries

**Date:** 2026-06-10  
**Mode:** Comprehensive  
**Analyst:** AI Assistant  
**Confidence:** High (direct source inspection), Medium (no live deployment or runtime analysis)

---

## 1. Security Assessment Summary

### Scope Evaluated
- **Domains:** All 6 — Authentication & Access Control, Data Handling & Exposure, Input Handling & Injection, Dependency & Supply Chain, Configuration & Infrastructure, Observability & Incident Response.
- **Artifacts inspected:** `package.json`, `server/static-server.js`, `server/amazon-api.js`, `server/api-proxy.js`, `server/ping-only.js`, `vite.config.js`, `app-config.js`, `src/config.js`, `src/lib/paapi.js`, `src/lib/telemetry.js`, `src/lib/giftCopy.js`, `src/lib/banner-filter.js`, `src/components/ThemedPageTemplate.jsx`, `src/data/market-gifts.js`, `cloudflare-worker/accept-language-redirect.js`, `wrangler.jsonc`, `public/.htaccess`, `public/eclipse-agosto-2026.html`, `migrations/*.sql`, `.env.example`, `.gitignore`, `tools/content-manager.js`.
- **Dependencies:** `npm audit` against npm registry.

### Top 3 Most Critical Findings

| ID | Description |
|---|---|
| SEC-001 | Default PostgreSQL password `postgres` hardcoded in production server — any network actor reaching the DB port can gain full access with zero authentication. |
| SEC-002 | `react-router` (v7.1.1) has 3 high-severity CVEs including deserialization RCE (CVSS 8.1) via vendored turbo-stream — client-side exploitation via crafted navigation. |
| SEC-003 | All API endpoints (`/api/products`, `/api/gifts/search`, `/api/search/log`, `/api/search/insights`, `/api/gifts/suggest`) are publicly accessible with no authentication, session, or API key check. |

### Security Maturity Snapshot
The project shows **awareness** of security basics (rate limiting, CSP headers, parameterized queries, IP anonymization) but has **critical gaps** in credential management, dependency patching, access control, and observability. It reflects a functional but immature security posture — acceptable for a low-risk affiliate content site, but not for any application handling user accounts, payments, or PII beyond basic analytics.

### Confidence Level
**High** for configuration and source-code findings. **Medium** for dependency CVE exploitability assessment (need to confirm runtime context).

### What Was Not Assessed
- Live deployment penetration testing (no staging/production access).
- Cloudflare WAF or origin shield configuration.
- Hostinger hPanel or hosting-layer security controls.
- PostgreSQL server configuration (TLS enforcement, network ACLs, role permissions).

---

## 2. Vulnerability Inventory

| ID | Title | Domain | Severity | Confidence | Component | Status |
|---|---|---|---|---|---|---|
| SEC-001 | Default PostgreSQL credentials in production server | Config & Infra | **Critical** | High | `server/static-server.js:64-73` | Confirmed |
| SEC-002 | react-router high-severity CVEs (deserialization RCE, DoS) | Dependency | **Critical** | High | `react-router@7.1.1` via `react-router-dom@7.1.1` | Confirmed |
| SEC-003 | No authentication on API endpoints | Auth & Access | **High** | High | All `/api/` routes | Confirmed |
| SEC-004 | No error monitoring, logging, or incident response | Observability | **High** | High | `src/lib/telemetry.js` (TODO comments), entire project | Confirmed |
| SEC-005 | Vite dev server with excessively permissive CORS and host settings | Config & Infra | **Medium** | High | `vite.config.js:56-59` | Confirmed |
| SEC-006 | `dangerouslySetInnerHTML` in component — potential XSS surface | Input Handling | **Medium** | Medium | `src/components/ThemedPageTemplate.jsx:12` | Suspected |
| SEC-007 | Hardcoded Amazon affiliate tag across codebase | Data Handling | **Low** | High | `gifts.json`, `config.js`, `content-manager.js` | Confirmed |
| SEC-008 | Missing `Permissions-Policy` HTTP header | Config & Infra | **Low** | High | `server/static-server.js:149-170` | Confirmed |
| SEC-009 | No rate limiter on `/api/search/insights` endpoint | Auth & Access | **Medium** | High | `server/static-server.js:791` | Confirmed |
| SEC-010 | AMAZON_ACCESS_KEY / AMAZON_SECRET_KEY read from env but no validation on startup | Config & Infra | **Medium** | High | `server/amazon-api.js:124-125` | Confirmed |
| SEC-011 | `allowedHosts: true` in Vite dev config enables DNS rebinding attacks | Config & Infra | **Medium** | High | `vite.config.js:59` | Confirmed |
| SEC-012 | No license, description, or author in package.json — legal ambiguity | Config & Infra | **Low** | High | `package.json` | Confirmed |

---

### Critical Finding Details

#### SEC-001: Default PostgreSQL credentials in production server
- **Domain:** Configuration and Infrastructure
- **Type:** CWE-798: Use of Hard-coded Credentials
- **Severity:** Critical (Project Overview: Medium) → **Higher severity wins per conflict rule**
- **Confidence:** High
- **Affected Component:** `server/static-server.js:64-73`
- **Status:** Confirmed
- **Evidence:** The `Pool` constructor at line 64-73 uses `'postgres'` as default for both `user` and `password`, and `'appdb'` as default database. The startup warning at line 43-45 explicitly notes this but does not prevent the server from running with these defaults.
- **Risk Narrative:** An attacker who gains network access to the PostgreSQL port (default 5432) can connect using the well-known `postgres:postgres` credentials. If the DB is exposed to the internet (common on shared hosting without proper firewall rules), this enables full read/write access to the gift catalog, search logs (containing anonymized IPs and user-agent strings), and any other data. The `search_logs` table accumulates user queries and IP data over time.
- **Remediation:** (1) Remove default credentials from source — require `PGPASSWORD` env var with no fallback. (2) Add startup guard that crashes the process if `PGPASSWORD` is missing or set to a known-default value. (3) Rotate the production password immediately. (4) Restrict PostgreSQL to listen only on `127.0.0.1` and enforce TLS for remote connections.
- **Acceptance Criterion:** `PGPASSWORD` must be explicitly set in environment. Server fails to start with a clear message if the variable is absent or matches known defaults. No default credentials exist in source code.
- **Effort:** S
- **Rollback Note:** Revert the startup guard change — the env var must be set before deployment or the server will not start.

#### SEC-002: react-router high-severity CVEs (deserialization RCE, DoS)
- **Domain:** Dependency and Supply Chain
- **Type:** CWE-502: Deserialization of Untrusted Data; CWE-400: Uncontrolled Resource Consumption; CWE-770: Allocation of Resources Without Limits or Throttling
- **Severity:** Critical (Project Overview: not flagged in risk register)
- **Confidence:** High
- **Affected Component:** `react-router@7.1.1` (via `react-router-dom@7.1.1`)
- **Status:** Confirmed
- **Evidence:** `npm audit` reports 4 vulnerabilities in react-router:
  - GHSA-49rj-9fvp-4h2h: Deserialization RCE in vendored turbo-stream (CVSS 8.1, High)
  - GHSA-8x6r-g9mw-2r78: DoS via unbounded path expansion in `__manifest` endpoint (CVSS 7.5, High)
  - GHSA-rxv8-25v2-qmq8: DoS via reflected user input in single-fetch (CVSS 7.5, High)
  - GHSA-2j2x-hqr9-3h42: Open redirect via protocol-relative URL (Moderate)
  - Fixed in `react-router@7.14.1`/`7.15.0`
- **Risk Narrative:** The turbo-stream deserialization vulnerability (GHSA-49rj-9fvp-4h2h, CVSS 8.1) allows arbitrary constructor invocation with attacker-controlled arguments. On the server (during SSR or data loading), this can lead to RCE. On the client, it can lead to data exfiltration or UI manipulation. The DoS vulnerabilities allow unauthenticated attackers to crash the application by sending crafted requests to the `__manifest` endpoint or reflected user input via single-fetch.
- **Remediation:** Upgrade `react-router-dom` from `^7.1.1` to `^7.15.0` (or latest 7.x). This is a semver-compatible (minor) bump. Run `npm install react-router-dom@latest` which will also update the `react-router` transitive dependency.
- **Acceptance Criterion:** `npm audit` reports zero high or critical vulnerabilities. Build and smoke test passes.
- **Effort:** S
- **Rollback Note:** Reset `package.json` and `package-lock.json` to previous commit, re-run `npm install`.

---

### High Finding Details

#### SEC-003: No authentication on API endpoints
- **Domain:** Authentication and Access Control
- **Type:** CWE-306: Missing Authentication for Critical Function
- **Severity:** High
- **Confidence:** High
- **Affected Component:** `server/static-server.js` — all `/api/` routes
- **Status:** Confirmed
- **Evidence:** Routes `/api/products`, `/api/gifts/search`, `/api/gifts/suggest`, `/api/search/log`, `/api/search/insights`, `/api/health`, `/api/ready` have zero authentication checks. The PAAPI proxy at `/api/products` exposes Amazon credentials usage to any caller. The insights endpoint exposes search analytics data.
- **Risk Narrative:** An attacker can:
  - Probe the Amazon PAAPI proxy free-of-charge, consuming the affiliate's API quota.
  - Read search analytics data (frequent queries, no-result queries, filter combinations) to infer business intelligence about the site's content and user behavior.
  - Submit arbitrary search queries to the database, though parameterized queries prevent SQL injection.
- **Remediation:** (1) Add an API key check via `x-api-key` header for `/api/products`. (2) Restrict `/api/search/insights` to internal HTTPS callers or add authentication. (3) Add IP-based allowlisting for admin endpoints.
- **Acceptance Criterion:** Unauthenticated requests to `/api/products` return 401. Authenticated requests with valid key succeed.
- **Effort:** M
- **Rollback Note:** Remove the API key middleware from the route chain.

#### SEC-004: No error monitoring, logging, or incident response
- **Domain:** Observability and Incident Response
- **Type:** CWE-778: Insufficient Logging
- **Severity:** High
- **Confidence:** High
- **Affected Component:** Entire project; `src/lib/telemetry.js:15-18`
- **Status:** Confirmed
- **Evidence:** The `telemetry.js` file has explicit `// TODO: Integrate with Sentry` and `// TODO: Send to analytics` comments. There is no error tracking, no structured logging, no alerting, and no incident response documentation. Console logs are the sole observability mechanism.
- **Risk Narrative:** Production errors (including security events like brute-force attempts, SQL failures, or API abuse) are invisible. A compromise could go undetected for weeks or months. Without audit logs, post-incident forensics is impossible. The search_logs table provides some query auditing but no security-relevant event logging.
- **Remediation:** (1) Integrate Sentry (free tier) for error tracking: install `@sentry/node`, configure DSN, instrument Express error middleware. (2) Add structured logging with `pino` or `winston`. (3) Define an incident response runbook in `docs/security/incident-response.md`. (4) Add alerting for: >5% error rate, repeated 401/403/429 responses, database connection failures.
- **Acceptance Criterion:** An intentional unhandled error generates a captured event in Sentry. Server logs include structured JSON entries with timestamp, level, and context.
- **Effort:** M
- **Rollback Note:** Remove Sentry DSN from env and uninstall packages.

#### SEC-010: Missing rate limiter on /api/search/insights
- **Domain:** Authentication and Access Control
- **Type:** CWE-770: Allocation of Resources Without Limits or Throttling
- **Severity:** Medium (escalated: High due to heavy SQL queries)
- **Confidence:** High
- **Affected Component:** `server/static-server.js:791-868`
- **Status:** Confirmed
- **Evidence:** The `/api/search/insights` endpoint performs 4 parallel SQL aggregation queries across the entire `search_logs` table but has no rate limiter attached, unlike all other `/api/` endpoints which use `searchRateLimit`, `suggestRateLimit`, or `apiRateLimit`.
- **Risk Narrative:** An attacker can issue repeated requests to this endpoint to exhaust database connections, causing a denial of service. The aggregation queries become expensive as `search_logs` grows. Each request triggers 4+ parallel queries.
- **Remediation:** Apply a rate limiter (e.g., 5 req/min per IP) to `/api/search/insights`. Add a query timeout guard.
- **Acceptance Criterion:** More than 5 requests to `/api/search/insights` in one minute from the same IP returns 429.
- **Effort:** S
- **Rollback Note:** Remove the rate limiter middleware from the route.

#### SEC-011: allowedHosts: true in Vite dev config
- **Domain:** Configuration and Infrastructure
- **Type:** CWE-345: Insufficient Verification of Data Authenticity
- **Severity:** Medium
- **Confidence:** High
- **Affected Component:** `vite.config.js:59`
- **Status:** Confirmed
- **Evidence:** The dev server configuration includes `allowedHosts: true`, which allows any hostname to connect.
- **Risk Narrative:** An attacker on the same network can perform DNS rebinding to bypass same-origin policy and interact with the Vite dev server, potentially accessing source code or injecting malicious modules during development.
- **Remediation:** Remove `allowedHosts: true` and explicitly list allowed hosts (e.g., `['localhost', '127.0.0.1']`). Or remove the line entirely (Vite defaults to restricting to localhost).
- **Acceptance Criterion:** Accessing the Vite dev server via a spoofed hostname returns a 403.
- **Effort:** S
- **Rollback Note:** Add the line back.

---

## 3. Dependency Risk Report

| Dependency | Version | CVE(s) | CVSS | Status | Upgrade Path | Blocked? |
|---|---|---|---|---|---|---|
| `react-router` | 7.1.1 | GHSA-49rj-9fvp-4h2h (Deserialization RCE), GHSA-8x6r-g9mw-2r78 (DoS), GHSA-rxv8-25v2-qmq8 (DoS), GHSA-2j2x-hqr9-3h42 (Open Redirect) | 8.1, 7.5, 7.5, 0.0 | Patched in v7.14.1+ | `react-router-dom@^7.15.0` | No |
| `react-router-dom` | 7.1.1 | (inherits from react-router) | — | Patched via react-router | Same as above | No |
| All other 29 prod deps | latest minors | None reported in npm audit | — | Clean | N/A | N/A |
| Dev deps (16) | latest minors | None reported | — | Clean | N/A | N/A |

**Note:** `package-lock.json` enables deterministic installs. No `package-lock.json` hashes were verified against a known-good baseline. No SCA tool (Snyk, Dependabot, Renovate) is configured.

**Critical path:** Only `react-router` has actionable vulnerabilities. All other packages are clean. The fix is a minor version bump (non-breaking).

---

## 4. Configuration and Infrastructure Findings

### Hardcoded Secrets
- **Amazon affiliate tag `skaldcraft-21`** is hardcoded in ~250 locations in `gifts.json`, plus `src/config.js`, `tools/content-manager.js`. This is a low-sensitivity identifier (not a credential), but it couples the codebase to a specific affiliate account.
- **Default DB credentials** (`postgres/postgres`) in `server/static-server.js:69` — **Critical** (see SEC-001).

### Security Headers (Express server)
| Header | Status | Value |
|---|---|---|
| `X-Content-Type-Options` | ✅ Set | `nosniff` |
| `X-Frame-Options` | ✅ Set | `DENY` |
| `X-XSS-Protection` | ✅ Set | `1; mode=block` |
| `Referrer-Policy` | ✅ Set | `strict-origin-when-cross-origin` |
| `Strict-Transport-Security` | ✅ Set | `max-age=31536000; includeSubDomains` |
| `Content-Security-Policy` | ✅ Set | Restrictive (self, Google Analytics, Cookiebot, fonts) |
| `Permissions-Policy` | ❌ **Missing** | Not set — enables unused browser features |
| `Cross-Origin-Embedder-Policy` | ⚠️ Dev only | `credentialless` (set only in vite.config.js) |

### CORS
- **Express:** Uses `cors` middleware (enabled) with default permissive behavior — allows all origins. This is somewhat mitigated by the CSP headers, but explicit origin allowlisting would be stronger.
- **Vite dev server:** `cors: true` is acceptable for development only.

### Apache (.htaccess)
- No security headers set beyond `X-Powered-By` and cache control.
- No CSP or HSTS at Apache level (delegated to Cloudflare Worker or Express).
- Rewrite rules look clean — no path traversal or open redirect vectors.

### Cloudflare Worker
- No security issues — simple Accept-Language based redirect.
- Uses 302 (temporary) redirect — appropriate for language detection.

### Observability Gaps
- No error monitoring (Sentry, DataDog, etc.)
- No structured logging
- No uptime monitoring beyond `/ping` endpoint
- No security event logging
- No incident response runbook

---

## 5. Suggested Prioritization for Action Planner Import

| Priority | Finding ID | Objective | Effort | Acceptance Criterion | Dependencies |
|---|---|---|---|---|---|
| **Now** | SEC-001 | Remove default DB credentials from source; require env var | S | Server fails to start without explicit PGPASSWORD | None |
| **Now** | SEC-002 | Upgrade react-router-dom to patched version | S | npm audit reports zero high/critical vulns | None |
| **Next** | SEC-003 | Add API key authentication to /api/products and /api/search/insights | M | Unauthenticated requests return 401 | SEC-001 (db security) |
| **Next** | SEC-004 | Integrate Sentry error monitoring | M | Captured error event on intentional failure | None |
| **Next** | SEC-010 | Add rate limiter to /api/search/insights | S | 429 returned after 5 req/min from same IP | None |
| **Next** | SEC-011 | Restrict Vite dev allowedHosts | S | Spoofed hostname returns 403 | None |
| **Later** | SEC-005 | Remove permissive CORS in Vite config | S | Only localhost allowed in dev | None |
| **Later** | SEC-006 | Review and refactor dangerouslySetInnerHTML usage | M | No unescaped user-controlled HTML can reach the component | None |
| **Later** | SEC-007 | Extract affiliate tag to env variable | M | Tag configurable via env var, not hardcoded | None |
| **Later** | SEC-008 | Add Permissions-Policy header | S | Header present in production responses | None |
| **Later** | SEC-012 | Add license, description, author to package.json | S | package.json contains these fields | None |

---

## 6. Hardening Recommendations

1. **Credential management overhaul:** Move all secrets (DB password, Amazon keys, Gemini AI key) to environment variables with no source-code fallbacks. Add a startup validation function that crashes hard if required secrets are missing. This is the single most impactful change.

2. **Dependency automation:** Enable Dependabot or Renovate on the repository for automated dependency updates. Configure weekly PRs for minor/patch updates. Add `npm audit` to the CI pipeline as a quality gate.

3. **Security headers hardening:** Add `Permissions-Policy: geolocation=(), microphone=(), camera=(), interest-cohort=()` to production server. Consider adding `Cross-Origin-Embedder-Policy: require-corp` for true cross-origin isolation.

4. **Network segmentation:** Ensure PostgreSQL listens only on `127.0.0.1` in production. Use a Unix socket if possible. Add `pg_hba.conf` rules to restrict to the application user only.

5. **API access control:** Even though this is a content site (not a user-facing app with accounts), the PAAPI proxy should be protected by an API key or referrer check to prevent 3rd-party quota consumption.

6. **Observability baseline:** Set up Sentry for error monitoring. This alone transforms "blind" production into a monitorable system. The `telemetry.js` file already has the integration points stubbed.

---

## 7. Gatekeeper Input: Gate G4 Evidence

| Finding ID | Title | Mitigation Status | Rationale / Requirements |
|---|---|---|---|
| SEC-001 | Default PostgreSQL credentials in production server | **Open** | No mitigation exists. Requires: (1) remove defaults from source, (2) add env var validation, (3) rotate production password. Effort: S. |
| SEC-002 | react-router high-severity CVEs (deserialization RCE, DoS) | **Open** | No mitigation exists. Requires: upgrade `react-router-dom` to `^7.15.0`. Effort: S. |

**Gate G4 Result: FAIL** — 2 Critical findings are Open with no mitigations in place.

---

## 8. Action Planner Input: Security Actions

### Now (Critical)

**ACT-SEC-001: Remove default DB credentials and require env var**
- **Priority:** Now
- **Effort:** S
- **Owner:** Infrastructure / Backend
- **Acceptance Criterion:** Server refuses to start if `PGPASSWORD` is absent or equals `'postgres'`. No default credentials in source.
- **Dependencies:** None

**ACT-SEC-002: Upgrade react-router-dom to patched version**
- **Priority:** Now
- **Effort:** S
- **Owner:** Frontend
- **Acceptance Criterion:** `npm audit` reports zero high/critical vulnerabilities.
- **Dependencies:** None

### Next (High)

**ACT-SEC-003: Add API key authentication to backend endpoints**
- **Priority:** Next
- **Effort:** M
- **Owner:** Backend
- **Acceptance Criterion:** Unauthenticated requests to `/api/products` return 401.
- **Dependencies:** SEC-001 (database should be secured first)

**ACT-SEC-004: Integrate Sentry error monitoring**
- **Priority:** Next
- **Effort:** M
- **Owner:** Backend + Frontend
- **Acceptance Criterion:** Intentional error generates a captured event in Sentry dashboard.
- **Dependencies:** None

**ACT-SEC-005: Add rate limiter to /api/search/insights**
- **Priority:** Next
- **Effort:** S
- **Owner:** Backend
- **Acceptance Criterion:** >5 req/min from same IP returns 429.
- **Dependencies:** None

**ACT-SEC-006: Restrict Vite dev allowedHosts**
- **Priority:** Next
- **Effort:** S
- **Owner:** Frontend
- **Acceptance Criterion:** Spoofed hostname returns 403 in dev.
- **Dependencies:** None

---

## 9. Assumptions and Unknowns

### What could not be assessed
- **Live deployment:** No access to production environment. Actual PostgreSQL configuration (TLS, network ACLs, pg_hba.conf), environment variable settings, hosting firewall rules, and Cloudflare WAF configuration are unknown.
- **Penetration testing:** No dynamic testing was performed. Findings are based on static source analysis and dependency audit only.
- **Third-party services:** Cookiebot, Google Analytics, and Google Fonts were not tested for their security posture.
- **Database schema completeness:** The `migrations/` directory may not reflect the full production schema. Additional tables or stored procedures may exist.

### Low-confidence findings
- **SEC-006 (dangerouslySetInnerHTML):** The `HtmlBlock` component renders HTML from static guide definition files. If these files ever accept user-contributed content or are populated from an untrusted source, XSS becomes exploitable. Currently the data originates from developer-controlled source files only. Confidence Medium — needs verification that no dynamic content pipeline feeds into it.

### Recommended follow-up activities
1. **Live configuration audit** — Verify production env vars, DB config, and hosting controls directly.
2. **SAST scan** — Run a SAST tool (e.g., Semgrep, CodeQL) against the full codebase to catch any missed injection paths.
3. **Dependency audit automation** — Enable Dependabot alerts on the repository.
4. **Penetration test** — After remediating SEC-001 and SEC-003, conduct a lightweight penetration test against the `/api/products` and search endpoints.
5. **Incident response runbook** — Author a basic runbook covering: how to detect an incident, who to contact, how to rotate credentials, and how to roll back a deployment.
